const express = require('express');
const router = express.Router();
const { RentalCar, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === 'admin';
    const filter = isAdmin ? {} : { isActive: true };
    const cars = await RentalCar.find(filter).sort({ name: 1 });
    res.json(cars.map(withId));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Car name is required' });
    const created = await RentalCar.create({
      name,
      category: req.body.category || '',
      seats: Number(req.body.seats || 4),
      transmission: req.body.transmission || 'Automatic',
      pricePerDay: Number(req.body.pricePerDay || 0),
      imageUrl: req.body.imageUrl || '',
      isActive: req.body.isActive !== false,
    });
    res.status(201).json({ id: String(created._id), message: 'Rental car created' });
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
    if (data.seats !== undefined) update.seats = Number(data.seats);
    if (data.transmission !== undefined) update.transmission = data.transmission;
    if (data.pricePerDay !== undefined) update.pricePerDay = Number(data.pricePerDay);
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (!Object.keys(update).length) return res.status(400).json({ message: 'No fields provided' });
    if (update.name === '') return res.status(400).json({ message: 'Car name is required' });
    const updated = await RentalCar.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Rental car not found' });
    res.json({ message: 'Rental car updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await RentalCar.findByIdAndDelete(req.params.id);
    res.json({ message: 'Rental car deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
