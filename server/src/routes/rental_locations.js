const express = require('express');
const router = express.Router();
const { RentalLocation, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

router.get('/', async (_req, res) => {
  try {
    const locations = await RentalLocation.find().sort({ name: 1 });
    res.json(locations.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Location name is required' });
    const existing = await RentalLocation.findOne({ name });
    if (existing) return res.status(400).json({ message: 'That location already exists' });
    const created = await RentalLocation.create({ name });
    res.status(201).json({ id: String(created._id), message: 'Location created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Location name is required' });
    const duplicate = await RentalLocation.findOne({ name, _id: { $ne: req.params.id } });
    if (duplicate) return res.status(400).json({ message: 'That location already exists' });
    const updated = await RentalLocation.findByIdAndUpdate(req.params.id, { name }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Location not found' });
    res.json({ message: 'Location updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await RentalLocation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Location deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
