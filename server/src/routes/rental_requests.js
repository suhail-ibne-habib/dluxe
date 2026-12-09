const express = require('express');
const router = express.Router();
const { RentalRequest, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { publicWriteLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');

const STATUSES = ['Inquiry', 'Confirmed', 'Cancelled'];

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const requests = await RentalRequest.find().sort({ createdAt: -1 });
    res.json(requests.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', publicWriteLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.pickupLocation || !body.returnLocation || !body.pickupDate || !body.returnDate || !body.flightNumber || !body.placeOfStay) {
      return res.status(400).json({ message: 'Pickup, return, dates, flight number, and place of stay are required' });
    }
    const created = await RentalRequest.create({
      carName: body.carName || 'Placeholder car',
      pickupLocation: body.pickupLocation,
      returnLocation: body.returnLocation,
      pickupDate: body.pickupDate,
      pickupTime: body.pickupTime || '',
      returnDate: body.returnDate,
      returnTime: body.returnTime || '',
      flightNumber: body.flightNumber,
      placeOfStay: body.placeOfStay,
      name: body.name || '',
      email: body.email || '',
      phone: body.phone || '',
      status: 'Inquiry',
    });
    res.status(201).json({ id: String(created._id), message: 'Rental request received' });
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
    const updated = await RentalRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Rental request not found' });
    res.json({ message: 'Rental request updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateStatus);
router.patch('/:id', requireAdmin, updateStatus);

module.exports = router;
