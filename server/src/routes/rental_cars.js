const express = require('express');
const router = express.Router();
const { db, nextId, num } = require('../config/db');

const starters = [
  {
    name: 'Mini Car',
    pricePerDay: 35.2,
    transmission: 'Manual',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
  {
    name: 'Economy',
    pricePerDay: 40,
    transmission: 'Automatic',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
  {
    name: 'Compact',
    pricePerDay: 44.8,
    transmission: 'Automatic',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
];

function present(item) {
  return {
    id: item.id,
    _id: item.id,
    name: item.name,
    pricePerDay: Number(item.pricePerDay || 0),
    transmission: item.transmission || 'Automatic',
    seats: Number(item.seats || 5),
    imageUrl: item.imageUrl || '',
    isActive: Boolean(item.isActive),
  };
}

async function seedRentalCars() {
  const count = await db().collection('rental_cars').countDocuments();
  if (count > 0) return;
  let id = await nextId('rental_cars');
  const docs = starters.map((car, index) => ({ ...car, id: id + index }));
  if (docs.length > 1) {
    await db().collection('counters').updateOne({ _id: 'rental_cars' }, { $set: { seq: id + docs.length - 1 } });
  }
  await db().collection('rental_cars').insertMany(docs);
}

router.get('/', async (req, res) => {
  try {
    const cars = await db().collection('rental_cars').find({}).sort({ id: 1 }).toArray();
    const isAdmin = req.authUser?.role === 'admin';
    const list = isAdmin ? cars : cars.filter((car) => car.isActive !== false);
    res.json(list.map(present));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body;
    if (!body.name) return res.status(400).json({ message: 'Name is required' });
    const id = await nextId('rental_cars');
    await db().collection('rental_cars').insertOne({
      id,
      name: body.name,
      pricePerDay: Number(body.pricePerDay || 0),
      transmission: body.transmission || 'Automatic',
      seats: Number(body.seats || 5),
      imageUrl: body.imageUrl || '',
      isActive: body.isActive !== false,
    });
    res.status(201).json({ id, message: 'Rental car created' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = req.body;
    const update = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.pricePerDay !== undefined) update.pricePerDay = Number(data.pricePerDay);
    if (data.transmission !== undefined) update.transmission = data.transmission;
    if (data.seats !== undefined) update.seats = Number(data.seats);
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (!Object.keys(update).length) return res.status(400).json({ message: 'No fields provided' });
    const result = await db().collection('rental_cars').updateOne({ id: num(req.params.id) }, { $set: update });
    if (!result.matchedCount) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Rental car updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db().collection('rental_cars').deleteOne({ id: num(req.params.id) });
    res.json({ message: 'Rental car deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
module.exports.seedRentalCars = seedRentalCars;
