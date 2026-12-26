const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const { Reservation, Location, Package, Airport, withId } = require('../models');
const { requireAdmin, requireAuth, getSessionFromRequest } = require('../middleware/requireAuth');
const { publicWriteLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');
const { bookingTotal, isRoundTrip, parsePassengerCount } = require('../utils/bookingPrice');
const { getAuth } = require('../auth');

const SERVICE_LEVELS = new Set(['Standard', 'Premium', 'VIP']);

async function formatReservation(doc) {
  const base = withId(doc);
  const [fromLocation, toLocation] = await Promise.all([
    base.fromLocationId ? Location.findById(base.fromLocationId) : null,
    base.toLocationId ? Location.findById(base.toLocationId) : null,
  ]);
  return {
    ...base,
    fromLocation: fromLocation
      ? { id: String(fromLocation._id), countryName: fromLocation.countryName }
      : null,
    toLocation: toLocation
      ? { id: String(toLocation._id), countryName: toLocation.countryName }
      : null,
  };
}

async function resolveTotalAmount(packageId, fromLocationId, fromAirport, passengers, tripType) {
  if (!packageId) return 0;

  const pkg = await Package.findById(packageId);
  if (!pkg || pkg.isActive === false) {
    const err = new Error('Invalid or inactive package');
    err.status = 400;
    throw err;
  }

  let amount = Number(pkg.basePrice) || 0;

  if (fromLocationId) {
    const airports = await Airport.find({ locationId: fromLocationId });
    const needle = String(fromAirport || '').toLowerCase();
    const airport =
      airports.find(
        (a) =>
          needle &&
          (needle.includes(String(a.name).toLowerCase()) ||
            String(a.name).toLowerCase().includes(needle.split(',')[0]?.trim() || needle))
      ) || airports[0];

    if (airport?.customPricing?.length) {
      const custom = airport.customPricing.find(
        (p) => String(p.packageId) === String(packageId)
      );
      if (custom && custom.customPrice != null) {
        amount = Number(custom.customPrice) || amount;
      }
    }
  }

  return bookingTotal(amount, passengers, tripType);
}

async function ensureCustomerAccount({ name, email, phone }) {
  if (!email || typeof email !== 'string') return;
  const normalized = email.trim().toLowerCase();
  if (!normalized || normalized === 'no-email@example.com') return;

  const { getNativeDb } = require('../config/mongo');
  const existing = await getNativeDb().collection('user').findOne({ email: normalized });
  if (existing) return;

  const auth = getAuth();
  const clientOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',')[0].trim();
  const tempPassword = `${crypto.randomBytes(16).toString('hex')}Aa1!`;
  await auth.api.signUpEmail({
    body: {
      name: name || 'Guest User',
      email: normalized,
      password: tempPassword,
      phone: phone && phone !== 'N/A' ? phone : undefined,
      isPasswordTemp: true,
    },
  });
  // One-time set-password link — never email the temporary password.
  await auth.api.requestPasswordReset({
    body: {
      email: normalized,
      redirectTo: `${clientOrigin}/reset-password`,
    },
  });
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const filter = {};

    if (isAdmin) {
      const email = req.query.email;
      if (email !== undefined && email !== null && email !== '') {
        if (typeof email !== 'string') {
          return res.status(400).json({ message: 'Invalid email' });
        }
        filter.customerEmail = email.trim();
      }
    } else {
      if (!req.user?.email || typeof req.user.email !== 'string') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      filter.customerEmail = req.user.email.trim();
    }

    const rows = await Reservation.find(filter).sort({ createdAt: -1 });
    res.json(await Promise.all(rows.map(formatReservation)));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const row = await Reservation.findById(req.params.id);
    if (!row) return res.status(404).json({ message: 'Reservation not found' });

    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === 'admin';
    const isOwner = session?.user?.email && session.user.email === row.customerEmail;
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(await formatReservation(row));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', publicWriteLimiter, async (req, res) => {
  try {
    const data = req.body || {};
    const session = await getSessionFromRequest(req).catch(() => null);

    const rawLevel = data.serviceLevel || data.service_level || 'Premium';
    const serviceLevel = SERVICE_LEVELS.has(rawLevel) ? rawLevel : 'Premium';

    const packageId = data.packageId || data.package_id || null;
    const fromLocationId =
      data.fromLocationId || data.fromLocation || data.from_location_id || null;
    const fromAirport = data.fromAirport || data.from_airport;
    if (!fromAirport) {
      return res.status(400).json({ message: 'fromAirport is required' });
    }
    if (!data.departureDate && !data.departure_date) {
      return res.status(400).json({ message: 'departureDate is required' });
    }

    const tripType = String(data.tripType || data.trip_type || 'one-way').toLowerCase();
    const roundTrip = isRoundTrip(tripType);
    if (roundTrip && !data.returnDate && !data.return_date) {
      return res.status(400).json({ message: 'returnDate is required for round trip' });
    }

    const passengers = parsePassengerCount(data.passengers);

    // Never trust client-supplied price/status/paymentStatus on public create.
    const totalAmount = await resolveTotalAmount(
      packageId,
      fromLocationId,
      fromAirport,
      passengers,
      roundTrip ? 'round-trip' : 'one-way'
    );

    const customerName =
      data.customerName || data.customer_name || 'Guest User';
    const customerEmail =
      data.customerEmail || data.customer_email || 'no-email@example.com';
    const customerPhone =
      data.customerPhone || data.customer_phone || 'N/A';

    const created = await Reservation.create({
      customerName,
      customerEmail,
      customerPhone,
      fromLocationId,
      fromAirport,
      toLocationId: data.toLocationId || data.toLocation || data.to_location_id || null,
      toAirport: data.toAirport || data.to_airport || null,
      departureDate: data.departureDate || data.departure_date,
      returnDate: roundTrip ? data.returnDate || data.return_date : null,
      tripType: roundTrip ? 'round-trip' : 'one-way',
      serviceDirection: data.serviceDirection || data.service_direction || 'Arrival',
      passengers,
      serviceLevel,
      packageId,
      totalAmount,
      status: 'Pending',
      paymentStatus: 'Unpaid',
      notes: data.notes || null,
      userId: session?.user?.id || null,
    });

    try {
      await ensureCustomerAccount({
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      });
    } catch (authError) {
      console.error('[AUTH] Auto-registration error (non-blocking):', authError);
    }

    res.status(201).json({ id: String(created._id), message: 'Reservation created' });
  } catch (error) {
    const status = error.status || 500;
    sendError(res, status, status === 400 ? error.message : 'Server error', error);
  }
});

async function updateReservation(req, res) {
  try {
    const data = req.body;
    const update = {};
    const map = {
      customerName: ['customerName', 'customer_name'],
      customerEmail: ['customerEmail', 'customer_email'],
      customerPhone: ['customerPhone', 'customer_phone'],
      fromLocationId: ['fromLocationId', 'from_location_id'],
      fromAirport: ['fromAirport', 'from_airport'],
      toLocationId: ['toLocationId', 'to_location_id'],
      toAirport: ['toAirport', 'to_airport'],
      departureDate: ['departureDate', 'departure_date'],
      returnDate: ['returnDate', 'return_date'],
      tripType: ['tripType', 'trip_type'],
      serviceDirection: ['serviceDirection', 'service_direction'],
      passengers: ['passengers'],
      serviceLevel: ['serviceLevel', 'service_level'],
      packageId: ['packageId', 'package_id'],
      status: ['status'],
      totalAmount: ['totalAmount', 'total_amount'],
      paymentStatus: ['paymentStatus', 'payment_status'],
      notes: ['notes'],
    };

    for (const [field, keys] of Object.entries(map)) {
      for (const key of keys) {
        if (data[key] !== undefined) {
          update[field] = data[key];
          break;
        }
      }
    }

    await Reservation.findByIdAndUpdate(req.params.id, update);
    res.json({ message: 'Reservation updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateReservation);
router.patch('/:id', requireAdmin, updateReservation);

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reservation deleted' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
