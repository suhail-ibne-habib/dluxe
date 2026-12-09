const express = require('express');
const router = express.Router();
const { CarServiceVehicle, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === 'admin';
    const filter = isAdmin ? {} : { isActive: true };
    const vehicles = await CarServiceVehicle.find(filter).sort({ name: 1 });
    res.json(vehicles.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Vehicle name is required' });
    const created = await CarServiceVehicle.create({
      name,
      category: req.body.category || '',
      capacity: Number(req.body.capacity || 3),
      price: Number(req.body.price || 0),
      description: req.body.description || '',
      imageUrl: req.body.imageUrl || '',
      isActive: req.body.isActive !== false,
    });
    res.status(201).json({ id: String(created._id), message: 'Fleet vehicle created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    const update = {};
    if (data.name !== undefined) update.name = String(data.name).trim();
    if (data.category !== undefined) update.category = data.category;
    if (data.capacity !== undefined) update.capacity = Number(data.capacity);
    if (data.price !== undefined) update.price = Number(data.price);
    if (data.description !== undefined) update.description = data.description;
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (!Object.keys(update).length) return res.status(400).json({ message: 'No fields provided' });
    if (update.name === '') return res.status(400).json({ message: 'Vehicle name is required' });
    const updated = await CarServiceVehicle.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Fleet vehicle not found' });
    res.json({ message: 'Fleet vehicle updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await CarServiceVehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fleet vehicle deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
