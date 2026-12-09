/**
 * One-time idempotent migration:
 * locations.airports[] (embedded) → airports collection
 * Remap airport_pages.airport_id (legacy numeric) → airportId (ObjectId)
 */
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();

const mongoose = require('mongoose');
const { connectMongo } = require('../config/mongo');
const { Location, Airport, AirportPage, Package } = require('../models');

function toObjectId(value) {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value;
  if (mongoose.Types.ObjectId.isValid(value)) {
    return new mongoose.Types.ObjectId(String(value));
  }
  return null;
}

async function buildPackageIdMap() {
  const packages = await Package.find({});
  const map = new Map();
  for (const pkg of packages) {
    const obj = typeof pkg.toObject === 'function' ? pkg.toObject() : pkg;
    if (obj.id != null) map.set(Number(obj.id), obj._id);
    map.set(String(obj._id), obj._id);
  }
  return map;
}

function mapPackageRefs(values, packageIdMap) {
  return (values || [])
    .map((value) => {
      if (value == null || value === '') return null;
      if (typeof value === 'object' && value.package_id != null) {
        // customPricing row handled elsewhere
        return null;
      }
      const asNum = Number(value);
      if (!Number.isNaN(asNum) && packageIdMap.has(asNum)) return packageIdMap.get(asNum);
      return toObjectId(value);
    })
    .filter(Boolean);
}

function mapCustomPricing(rows, packageIdMap) {
  return (rows || [])
    .filter((row) => row && row.custom_price != null && row.custom_price !== '')
    .map((row) => {
      const rawPkg = row.package_id ?? row.packageId;
      const asNum = Number(rawPkg);
      const packageId =
        (!Number.isNaN(asNum) && packageIdMap.has(asNum) && packageIdMap.get(asNum)) ||
        toObjectId(rawPkg);
      if (!packageId) return null;
      return {
        packageId,
        customPrice: Number(row.custom_price ?? row.customPrice),
      };
    })
    .filter(Boolean);
}

async function migrate() {
  await connectMongo();

  const packageIdMap = await buildPackageIdMap();
  // Read via native collection so unschematized embedded `airports` are visible
  const locations = await Location.collection.find({}).toArray();
  let locationsScanned = 0;
  let locationsMigrated = 0;
  let locationsSkipped = 0;
  let airportsCreated = 0;
  let pagesRemapped = 0;

  // old numeric airport id → new Airport ObjectId
  const airportIdRemap = new Map();

  for (const location of locations) {
    locationsScanned += 1;
    const embedded = Array.isArray(location.airports) ? location.airports : [];

    if (!embedded.length) {
      locationsSkipped += 1;
      continue;
    }

    const existingCount = await Airport.countDocuments({ locationId: location._id });
    if (existingCount > 0) {
      // Still collect remaps if airports already exist (match by legacy id when stored, else by name)
      const existing = await Airport.find({ locationId: location._id });
      for (const emb of embedded) {
        if (emb?.id == null) continue;
        const match =
          existing.find((a) => Number(a.legacyId) === Number(emb.id)) ||
          existing.find((a) => a.name === emb.name);
        if (match) airportIdRemap.set(Number(emb.id), match._id);
      }
      locationsSkipped += 1;
      continue;
    }

    for (const emb of embedded) {
      const created = await Airport.create({
        locationId: location._id,
        name: emb.name,
        link: emb.link || '',
        note: emb.note || null,
        excludedPackages: mapPackageRefs(emb.excludedPackages, packageIdMap),
        customPricing: mapCustomPricing(emb.customPricing, packageIdMap),
        legacyId: emb.id != null ? Number(emb.id) : undefined,
      });
      airportsCreated += 1;
      if (emb.id != null) airportIdRemap.set(Number(emb.id), created._id);
    }

    await Location.collection.updateOne(
      { _id: location._id },
      { $unset: { airports: 1 } }
    );
    locationsMigrated += 1;
  }

  // If we skipped locations (already migrated), rebuild remap from Airport.legacyId
  if (airportIdRemap.size === 0) {
    const withLegacy = await Airport.find({ legacyId: { $exists: true, $ne: null } });
    for (const airport of withLegacy) {
      airportIdRemap.set(Number(airport.legacyId), airport._id);
    }
  }

  // Remap CMS pages: legacy numeric airport_id → ObjectId airportId
  const pageDocs = await AirportPage.collection.find({}).toArray();
  for (const page of pageDocs) {
    // Already linked to a real Airport ObjectId — leave alone
    if (page.airportId && (await Airport.exists({ _id: page.airportId }))) {
      continue;
    }

    const legacyAirportId = page.airport_id ?? page.airportId;
    if (legacyAirportId == null || legacyAirportId === '') continue;

    // airportId already an ObjectId pointing at an Airport — leave alone
    if (
      mongoose.Types.ObjectId.isValid(String(legacyAirportId)) &&
      String(legacyAirportId).length === 24 &&
      (await Airport.exists({ _id: legacyAirportId }))
    ) {
      continue;
    }

    const numericId = Number(legacyAirportId);
    const newId = airportIdRemap.get(numericId);
    if (!newId) {
      console.warn(
        `Could not remap page ${page.slug || page._id}: airport_id=${legacyAirportId}`
      );
      continue;
    }

    await AirportPage.collection.updateOne(
      { _id: page._id },
      {
        $set: {
          airportId: newId,
          // Keep camelCase mirrors so hydrate/API work with current schema
          isPublished: page.isPublished ?? page.is_published ?? true,
          pageTitle: page.pageTitle || page.page_title || page.slug,
          metaDescription: page.metaDescription || page.meta_description || '',
          heroImageUrl: page.heroImageUrl || page.hero_image_url || '',
        },
      }
    );
    pagesRemapped += 1;
  }

  console.log(
    JSON.stringify(
      {
        locationsScanned,
        locationsMigrated,
        locationsSkipped,
        airportsCreated,
        pagesRemapped,
        airportIdRemapSize: airportIdRemap.size,
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
