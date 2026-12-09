const express = require('express');
const router = express.Router();
const { Tour, TourBooking, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { publicWriteLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');

const STATUSES = ['Inquiry', 'Confirmed', 'Cancelled'];

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const bookings = await TourBooking.find().sort({ createdAt: -1 });
    res.json(bookings.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', publicWriteLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.tourId || !body.date || !body.name || !body.email) {
      return res.status(400).json({ message: 'Tour, date, name, and email are required' });
    }
    const tour = await Tour.findOne({ _id: body.tourId, isActive: true });
    if (!tour) return res.status(404).json({ message: 'Tour not found' });
    const created = await TourBooking.create({
      tourId: tour._id,
      tourName: tour.name,
      date: body.date,
      guests: Math.max(1, Number(body.guests || 1)),
      name: body.name,
      email: body.email,
      phone: body.phone || '',
      notes: body.notes || '',
      status: 'Inquiry',
    });
    res.status(201).json({ id: String(created._id), message: 'Tour request received' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

async function updateStatus(req, res) {
  try {
    const status = req.body.status;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updated = await TourBooking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Tour booking not found' });
    res.json({ message: 'Tour booking updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateStatus);
router.patch('/:id', requireAdmin, updateStatus);

module.exports = router;
