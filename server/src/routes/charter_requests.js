const express = require('express');
const router = express.Router();
const { CharterRequest, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { publicWriteLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');

const STATUSES = ['Inquiry', 'Confirmed', 'Cancelled'];

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const requests = await CharterRequest.find().sort({ createdAt: -1 });
    res.json(requests.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', publicWriteLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const contact = body.contact || {};
    const name = body.name || contact.fullName || '';
    const email = body.email || contact.email || '';
    const phone = body.phone || contact.phone || '';
    const notes = body.notes || contact.notes || '';

    const departureCountry = body.departureCountry || body.fromAirport || '';
    const destinationCountry = body.destinationCountry || body.toAirport || '';
    const tripType = body.tripType || '';

    if (!tripType || !departureCountry || !destinationCountry || !body.departureDate || !name || !email) {
      return res.status(400).json({ message: 'Trip type, route, departure date, name, and email are required' });
    }

    const normalizedTrip = String(tripType).toLowerCase();
    const isRoundTrip = normalizedTrip === 'round-trip' || normalizedTrip === 'round trip';
    if (isRoundTrip && !body.returnDate) {
      return res.status(400).json({ message: 'Return date is required for round trip' });
    }

    const created = await CharterRequest.create({
      tripType,
      departureCountry,
      destinationCountry,
      fromAirport: body.fromAirport || departureCountry,
      toAirport: body.toAirport || destinationCountry,
      departureDate: body.departureDate,
      departureTime: body.departureTime || '',
      returnDate: body.returnDate || '',
      returnTime: body.returnTime || '',
      passengers: Math.max(1, Number(body.passengers || 1)),
      aircraftType: body.aircraftType || '',
      hasConnection: Boolean(body.hasConnection),
      connectionFlight: body.connectionFlight || '',
      notes,
      name,
      email,
      phone,
      status: 'Inquiry',
    });
    res.status(201).json({ id: String(created._id), message: 'Charter request received' });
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
    const updated = await CharterRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Charter request not found' });
    res.json({ message: 'Charter request updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateStatus);
router.patch('/:id', requireAdmin, updateStatus);

module.exports = router;
