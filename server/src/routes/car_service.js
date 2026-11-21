const express = require('express');
const router = express.Router();
const { db, nextId, num } = require('../config/db');

const starters = [
  {
    name: 'Mercedes Sprinter',
    pricePerHour: 350,
    seats: 14,
    chairType: 'Captain chairs / bench seating',
    exteriorColor: 'Black',
    summary: 'Spacious group transfer van for families and parties.',
    imageUrl: 'https://images.unsplash.com/photo-1544620341-11cb2aa7b452?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
  },
  {
    name: 'Suburban Tahoe',
    pricePerHour: 250,
    seats: 7,
    chairType: 'Leather captain seats',
    exteriorColor: 'Black',
    summary: 'Full-size SUV comfort for airport and island runs.',
    imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
  },
  {
    name: 'Chevrolet Suburban',
    pricePerHour: 250,
    seats: 7,
    chairType: 'Leather seating',
    exteriorColor: 'White',
    summary: 'Roomy SUV with luggage space for VIP transfers.',
    imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
  },
  {
    name: 'BMW X6',
    pricePerHour: 200,
    seats: 5,
    chairType: 'Sport leather seats',
    exteriorColor: 'Dark grey',
    summary: 'Executive coupe-SUV for stylish point-to-point service.',
    imageUrl: 'https://images.unsplash.com/photo-1617531653332-bd46c24f7064?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
  },
];

function present(item) {
  return {
    id: item.id,
    _id: item.id,
    name: item.name,
    pricePerHour: Number(item.pricePerHour || 0),
    seats: Number(item.seats || 0),
    chairType: item.chairType || '',
    exteriorColor: item.exteriorColor || '',
    summary: item.summary || '',
    imageUrl: item.imageUrl || '',
    isActive: Boolean(item.isActive),
  };
}

async function seedCarServiceVehicles() {
  const count = await db().collection('car_service_vehicles').countDocuments();
  if (count > 0) return;
  let id = await nextId('car_service_vehicles');
  const docs = starters.map((car, index) => ({ ...car, id: id + index }));
  if (docs.length > 1) {
    await db().collection('counters').updateOne({ _id: 'car_service_vehicles' }, { $set: { seq: id + docs.length - 1 } });
  }
  await db().collection('car_service_vehicles').insertMany(docs);
}

router.get('/vehicles', async (req, res) => {
  try {
    const cars = await db().collection('car_service_vehicles').find({}).sort({ id: 1 }).toArray();
    const isAdmin = req.authUser?.role === 'admin';
    const list = isAdmin ? cars : cars.filter((car) => car.isActive !== false);
    res.json(list.map(present));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/vehicles', async (req, res) => {
  try {
    const body = req.body;
    if (!body.name) return res.status(400).json({ message: 'Name is required' });
    const id = await nextId('car_service_vehicles');
    await db().collection('car_service_vehicles').insertOne({
      id,
      name: body.name,
      pricePerHour: Number(body.pricePerHour || 0),
      seats: Number(body.seats || 0),
      chairType: body.chairType || '',
      exteriorColor: body.exteriorColor || '',
      summary: body.summary || '',
      imageUrl: body.imageUrl || '',
      isActive: body.isActive !== false,
    });
    res.status(201).json({ id, message: 'Vehicle created' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/vehicles/:id', async (req, res) => {
  try {
    const data = req.body;
    const update = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.pricePerHour !== undefined) update.pricePerHour = Number(data.pricePerHour);
    if (data.seats !== undefined) update.seats = Number(data.seats);
    if (data.chairType !== undefined) update.chairType = data.chairType;
    if (data.exteriorColor !== undefined) update.exteriorColor = data.exteriorColor;
    if (data.summary !== undefined) update.summary = data.summary;
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (!Object.keys(update).length) return res.status(400).json({ message: 'No fields provided' });
    const result = await db().collection('car_service_vehicles').updateOne({ id: num(req.params.id) }, { $set: update });
    if (!result.matchedCount) return res.status(404).json({ message: 'Vehicle not found' });
    res.json({ message: 'Vehicle updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/vehicles/:id', async (req, res) => {
  try {
    await db().collection('car_service_vehicles').deleteOne({ id: num(req.params.id) });
    res.json({ message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/requests', async (req, res) => {
  try {
    const requests = await db().collection('car_service_requests').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
    res.json(requests.map((item) => ({ ...item, _id: item.id })));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/requests', async (req, res) => {
  try {
    const body = req.body;
    if (!body.pickupLocation || !body.dropoffLocation || !body.serviceDate || !body.vehicleName || !body.name || !body.email) {
      return res.status(400).json({ message: 'Pickup, drop-off, date, vehicle, name, and email are required' });
    }
    const hours = Math.max(1, Number(body.hours || 1));
    const rate = Number(body.pricePerHour || 0);
    const id = await nextId('car_service_requests');
    await db().collection('car_service_requests').insertOne({
      id,
      vehicleId: body.vehicleId ? num(body.vehicleId) : null,
      vehicleName: body.vehicleName,
      pricePerHour: rate,
      hours,
      estimatedTotal: rate * hours,
      pickupLocation: body.pickupLocation,
      dropoffLocation: body.dropoffLocation,
      serviceDate: body.serviceDate,
      serviceTime: body.serviceTime || '',
      notes: body.notes || '',
      name: body.name,
      email: body.email,
      phone: body.phone || '',
      status: 'Inquiry',
      createdAt: new Date(),
    });
    res.status(201).json({ id, message: 'Car service request received' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/requests/:id', async (req, res) => {
  try {
    const status = req.body.status;
    if (!['Inquiry', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    await db().collection('car_service_requests').updateOne({ id: num(req.params.id) }, { $set: { status } });
    res.json({ message: 'Request updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
module.exports.seedCarServiceVehicles = seedCarServiceVehicles;
