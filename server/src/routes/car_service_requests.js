const express = require('express');
const router = express.Router();
const { CarServiceRequest, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { publicWriteLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');

const STATUSES = ['Inquiry', 'Confirmed', 'Cancelled'];

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const requests = await CarServiceRequest.find().sort({ createdAt: -1 });
    res.json(requests.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', publicWriteLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.pickupLocation || !body.dropoffLocation || !body.serviceDate) {
      return res.status(400).json({ message: 'Pickup, dropoff, and service date are required' });
    }
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and phone are required' });
    }
    const created = await CarServiceRequest.create({
      vehicleName: body.vehicleName || 'Car service',
      pickupLocation: body.pickupLocation,
      dropoffLocation: body.dropoffLocation,
      serviceDate: body.serviceDate,
      serviceTime: body.serviceTime || '',
      flightNumber: body.flightNumber || '',
      placeOfStay: body.placeOfStay || '',
      passengers: Math.max(1, Number(body.passengers || 1)),
      name,
      email,
      phone,
      notes: body.notes || '',
      status: 'Inquiry',
    });
    res.status(201).json({ id: String(created._id), message: 'Car service request received' });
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
    const updated = await CarServiceRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Car service request not found' });
    res.json({ message: 'Car service request updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateStatus);
router.patch('/:id', requireAdmin, updateStatus);

module.exports = router;
