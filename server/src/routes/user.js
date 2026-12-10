const express = require('express');
const router = express.Router();
const { Reservation, Location, withId } = require('../models');
const { requireAuth, requireAdmin } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');
const { getAuth } = require('../auth');

router.get('/', requireAdmin, async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'Email required' });
    }

    const { getNativeDb } = require('../config/mongo');
    const user = await getNativeDb().collection('user').findOne({
      email: email.trim().toLowerCase(),
    });

    if (user) {
      return res.json({
        id: String(user.id || user._id),
        name: user.name,
        email: user.email,
        is_password_temp: user.isPasswordTemp,
      });
    }
    res.json(null);
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, email, password, phone, isPasswordTemp } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const auth = getAuth();
    const created = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        phone: phone || undefined,
        isPasswordTemp: Boolean(isPasswordTemp),
      },
    });

    if (isPasswordTemp) {
      const clientOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',')[0].trim();
      await auth.api.requestPasswordReset({
        body: {
          email,
          redirectTo: `${clientOrigin}/reset-password`,
        },
      });
    }

    res.status(201).json({
      id: created?.user?.id || created?.id,
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('Create User Error:', error);
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/bookings', requireAuth, async (req, res) => {
  try {
    const bookings = await Reservation.find({ customerEmail: req.user.email }).sort({
      createdAt: -1,
    });

    const formatted = await Promise.all(
      bookings.map(async (row) => {
        const base = withId(row);
        const [fromLocation, toLocation] = await Promise.all([
          row.fromLocationId ? Location.findById(row.fromLocationId) : null,
          row.toLocationId ? Location.findById(row.toLocationId) : null,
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
      })
    );

    res.json(formatted);
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { password, isPasswordTemp } = req.body;
    const auth = getAuth();
    const { fromNodeHeaders } = await import('better-auth/node');

    if (password) {
      await auth.api.setUserPassword({
        body: { userId: req.params.id, newPassword: password },
        headers: fromNodeHeaders(req.headers),
      });

      if (isPasswordTemp) {
        const users = await auth.api.listUsers({
          query: { limit: 100 },
          headers: fromNodeHeaders(req.headers),
        });
        const user = (users?.users || []).find((u) => u.id === req.params.id);
        if (user) {
          await auth.api
            .adminUpdateUser({
              body: { userId: req.params.id, data: { isPasswordTemp: true } },
              headers: fromNodeHeaders(req.headers),
            })
            .catch(() => null);
          const clientOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',')[0].trim();
          await auth.api.requestPasswordReset({
            body: {
              email: user.email,
              redirectTo: `${clientOrigin}/reset-password`,
            },
          });
        }
      }
    }

    res.json({ message: 'User updated' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const auth = getAuth();
    const { fromNodeHeaders } = await import('better-auth/node');
    await auth.api.removeUser({
      body: { userId: req.params.id },
      headers: fromNodeHeaders(req.headers),
    });
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
