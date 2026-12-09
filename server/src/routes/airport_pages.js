const express = require('express');
const router = express.Router();
const { AirportPage, Airport, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sanitizeCmsHtml } = require('../utils/sanitizeHtml');
const { sendError } = require('../utils/httpError');

function mapPage(doc, airport) {
  const p = withId(doc);
  const airportRef = p.airportId || p.airport_id || null;
  return {
    ...p,
    page_title: p.pageTitle || p.page_title,
    meta_description: p.metaDescription || p.meta_description,
    hero_image_url: p.heroImageUrl || p.hero_image_url,
    is_published: p.isPublished ?? p.is_published,
    airport_id: airportRef ? String(airportRef) : null,
    airport_name: airport?.name || null,
    airport_booking_link: airport?.link || null,
    airport_note: airport?.note || null,
    created_at: p.createdAt || p.created_at,
    updated_at: p.updatedAt || p.updated_at,
  };
}

function isAdminSession(session) {
  return session?.user?.role === 'admin';
}

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const filter = isAdminSession(session) ? {} : { isPublished: true };
    const pages = await AirportPage.find(filter).sort({ createdAt: -1 });
    const airports = await Airport.find({
      _id: { $in: pages.map((p) => p.airportId).filter(Boolean) },
    });
    const byId = new Map(airports.map((a) => [String(a._id), a]));
    res.json(pages.map((p) => mapPage(p, byId.get(String(p.airportId)))));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const page = await AirportPage.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: 'Airport page not found' });
    if (!page.isPublished && !isAdminSession(session)) {
      return res.status(404).json({ message: 'Airport page not found' });
    }
    const airport = page.airportId ? await Airport.findById(page.airportId) : null;
    res.json(mapPage(page, airport));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const existing = await AirportPage.findOne({ slug: body.slug });
    if (existing) {
      return res.status(400).json({ message: 'A page with this URL slug already exists.' });
    }

    const created = await AirportPage.create({
      slug: body.slug,
      pageTitle: body.page_title || body.pageTitle,
      metaDescription: body.meta_description || body.metaDescription,
      heroImageUrl: body.hero_image_url || body.heroImageUrl,
      content: sanitizeCmsHtml(body.content || ''),
      isPublished: body.is_published ?? body.isPublished ?? true,
      airportId: body.airport_id || body.airportId || null,
      faqs: body.faqs || [],
    });

    res.status(201).json({ id: String(created._id), message: 'Airport page created successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const existing = await AirportPage.findOne({
      slug: body.slug,
      _id: { $ne: req.params.id },
    });
    if (existing) {
      return res.status(400).json({ message: 'A page with this URL slug already exists.' });
    }

    const airportId = body.airport_id || body.airportId || null;
    if (airportId) {
      await AirportPage.updateMany(
        { airportId, _id: { $ne: req.params.id } },
        { $set: { airportId: null } }
      );
    }

    const update = {
      slug: body.slug,
      pageTitle: body.page_title || body.pageTitle,
      metaDescription: body.meta_description || body.metaDescription,
      heroImageUrl: body.hero_image_url || body.heroImageUrl,
      isPublished: body.is_published ?? body.isPublished,
      airportId,
      faqs: body.faqs || [],
    };
    if (body.content !== undefined) {
      update.content = sanitizeCmsHtml(body.content || '');
    }

    await AirportPage.findByIdAndUpdate(req.params.id, update);

    res.json({ message: 'Airport page updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await AirportPage.findByIdAndDelete(req.params.id);
    res.json({ message: 'Airport page deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
