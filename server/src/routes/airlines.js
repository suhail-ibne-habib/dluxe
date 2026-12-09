const express = require('express');
const router = express.Router();
const { Airline, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === 'admin';
    const filter = isAdmin ? {} : { isActive: true };
    const airlines = await Airline.find(filter).sort({ name: 1 });
    res.json(airlines.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Airline name is required' });
    const existing = await Airline.findOne({ name });
    if (existing) return res.status(400).json({ message: 'That airline already exists' });
    const created = await Airline.create({
      name,
      code: req.body.code ? String(req.body.code).trim().toUpperCase() : null,
      isActive: req.body.isActive !== false,
    });
    res.status(201).json({ id: String(created._id), message: 'Airline created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Airline name is required' });
    const duplicate = await Airline.findOne({ name, _id: { $ne: req.params.id } });
    if (duplicate) return res.status(400).json({ message: 'That airline already exists' });
    const updated = await Airline.findByIdAndUpdate(
      req.params.id,
      {
        name,
        code: req.body.code ? String(req.body.code).trim().toUpperCase() : null,
        isActive: Boolean(req.body.isActive),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Airline not found' });
    res.json({ message: 'Airline updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Airline.findByIdAndDelete(req.params.id);
    res.json({ message: 'Airline deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
