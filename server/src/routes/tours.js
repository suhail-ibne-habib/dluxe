const express = require('express');
const router = express.Router();
const { Tour, TourBooking, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

function slugify(value) {
  return (
    String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'tour'
  );
}

async function present(tour) {
  const base = withId(tour);
  const totalBookings = await TourBooking.countDocuments({
    tourId: tour._id,
    status: { $ne: 'Cancelled' },
  });
  return { ...base, totalBookings };
}

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === 'admin';
    const filter = isAdmin ? {} : { isActive: true };
    const tours = await Tour.find(filter).sort({ createdAt: 1 });
    res.json(await Promise.all(tours.map(present)));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    const item = await Tour.findOne({ slug: req.params.slug, isActive: true });
    if (!item) return res.status(404).json({ message: 'Tour not found' });
    res.json(await present(item));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    if (!body.name) return res.status(400).json({ message: 'Name is required' });
    let slug = slugify(body.slug || body.name);
    const taken = await Tour.findOne({ slug });
    if (taken) slug = `${slug}-${Date.now().toString().slice(-4)}`;
    const created = await Tour.create({
      name: body.name,
      slug,
      category: body.category || body.name,
      summary: body.summary || '',
      description: body.description || '',
      duration: body.duration || '',
      price: Number(body.price || 0),
      imageUrl: body.imageUrl || '',
      isActive: body.isActive !== false,
      isPopular: Boolean(body.isPopular),
    });
    res.status(201).json({ id: String(created._id), slug: created.slug, message: 'Tour created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    const current = await Tour.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Tour not found' });
    const update = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.category !== undefined) update.category = data.category;
    if (data.summary !== undefined) update.summary = data.summary;
    if (data.description !== undefined) update.description = data.description;
    if (data.duration !== undefined) update.duration = data.duration;
    if (data.price !== undefined) update.price = Number(data.price);
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (data.isPopular !== undefined) update.isPopular = Boolean(data.isPopular);
    if (data.slug !== undefined && data.slug !== current.slug) {
      const slug = slugify(data.slug);
      const taken = await Tour.findOne({ slug, _id: { $ne: current._id } });
      if (taken) return res.status(400).json({ message: 'That link is already used' });
      update.slug = slug;
    }
    if (!Object.keys(update).length) return res.status(400).json({ message: 'No fields provided' });
    await Tour.findByIdAndUpdate(current._id, update);
    res.json({ message: 'Tour updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Tour.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tour deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
