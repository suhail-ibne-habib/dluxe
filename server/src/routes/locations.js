const express = require('express');
const router = express.Router();
const { Location, Airport, AirportPage, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

async function hydrateLocation(location) {
  const base = withId(location);
  const airports = await Airport.find({ locationId: location._id });
  const pages = await AirportPage.find({
    airportId: { $in: airports.map((a) => a._id) },
    $or: [{ isPublished: true }, { is_published: true }],
  });
  const pageByAirport = new Map(
    pages.map((p) => [String(p.airportId || p.airport_id), p])
  );

  base.airports = airports.map((airport) => {
    const page = pageByAirport.get(String(airport._id));
    return {
      ...withId(airport),
      page_id: page ? String(page._id) : null,
      page_slug: page?.slug || null,
      excludedPackages: (airport.excludedPackages || []).map(String),
      customPricing: (airport.customPricing || []).map((p) => ({
        package_id: String(p.packageId),
        custom_price: p.customPrice,
      })),
    };
  });
  return base;
}

router.get('/', async (_req, res) => {
  try {
    const locations = await Location.find().sort({ countryName: 1 });
    res.json(await Promise.all(locations.map(hydrateLocation)));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json(await hydrateLocation(location));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

function airportPayloadFields(airport) {
  return {
    name: airport.name,
    link: airport.link,
    note: airport.note || null,
    excludedPackages: airport.excludedPackages || [],
    customPricing: (airport.customPricing || [])
      .filter((p) => p.custom_price != null && p.custom_price !== '')
      .map((p) => ({
        packageId: p.package_id || p.packageId,
        customPrice: Number(p.custom_price ?? p.customPrice),
      })),
  };
}

async function attachAirportPage(airportDocId, pageId) {
  if (!pageId) return;
  await AirportPage.updateMany({ airportId: airportDocId }, { $set: { airportId: null } });
  await AirportPage.findByIdAndUpdate(pageId, { airportId: airportDocId });
}

async function syncAirports(locationId, airports = []) {
  const existing = await Airport.find({ locationId });
  const existingById = new Map(existing.map((a) => [String(a._id), a]));
  const keptIds = new Set();

  for (const airport of airports) {
    const incomingId = airport._id || airport.id || null;
    const fields = airportPayloadFields(airport);

    if (incomingId && existingById.has(String(incomingId))) {
      const id = String(incomingId);
      keptIds.add(id);
      await Airport.findByIdAndUpdate(id, { $set: fields });
      if (airport.page_id) await attachAirportPage(id, airport.page_id);
      continue;
    }

    const created = await Airport.create({ locationId, ...fields });
    keptIds.add(String(created._id));
    if (airport.page_id) await attachAirportPage(created._id, airport.page_id);
  }

  const toRemove = existing.filter((a) => !keptIds.has(String(a._id)));
  if (toRemove.length) {
    await AirportPage.updateMany(
      { airportId: { $in: toRemove.map((a) => a._id) } },
      { $set: { airportId: null } }
    );
    await Airport.deleteMany({ _id: { $in: toRemove.map((a) => a._id) } });
  }
}

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { countryName, flagIcon, airports } = req.body;
    const location = await Location.create({ countryName, flagIcon });
    await syncAirports(location._id, airports);
    res.status(201).json({ id: String(location._id), message: 'Location created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { countryName, flagIcon, airports } = req.body;
    const location = await Location.findByIdAndUpdate(
      req.params.id,
      { countryName, flagIcon },
      { new: true }
    );
    if (!location) return res.status(404).json({ message: 'Location not found' });
    await syncAirports(location._id, airports);
    res.json({ message: 'Location updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const airports = await Airport.find({ locationId: req.params.id });
    if (airports.length) {
      await AirportPage.updateMany(
        { airportId: { $in: airports.map((a) => a._id) } },
        { $set: { airportId: null } }
      );
      await Airport.deleteMany({ locationId: req.params.id });
    }
    await Location.findByIdAndDelete(req.params.id);
    res.json({ message: 'Location deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
