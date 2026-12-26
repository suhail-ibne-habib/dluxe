const express = require('express');
const router = express.Router();
const { Setting } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

/** Keys safe to expose without auth (public site contact widgets). */
const PUBLIC_KEYS = new Set(['whatsapp_number', 'whatsapp', 'contact_email']);

/** Never echoed back to clients; only updated when a non-empty value is sent. */
const WRITE_ONLY_KEYS = new Set(['smtp_pass']);

function isAdmin(session) {
  return session?.user?.role === 'admin';
}

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    const admin = isAdmin(session);
    const rows = await Setting.find();
    const settings = {};

    for (const row of rows) {
      if (!admin && !PUBLIC_KEYS.has(row.key)) continue;

      if (WRITE_ONLY_KEYS.has(row.key)) {
        settings[`${row.key}_configured`] = Boolean(row.value);
        settings[row.key] = '';
        continue;
      }

      settings[row.key] = row.value;
    }

    res.json(settings);
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const session = await getSessionFromRequest(req);
    const admin = isAdmin(session);

    if (!PUBLIC_KEYS.has(key) && !admin) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const row = await Setting.findOne({ key });
    if (!row) return res.status(404).json({ message: 'Setting not found' });

    if (WRITE_ONLY_KEYS.has(key)) {
      return res.json({ value: '', configured: Boolean(row.value) });
    }

    res.json({ value: row.value });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/', requireAdmin, async (req, res) => {
  try {
    const settings = req.body;
    for (const [key, value] of Object.entries(settings)) {
      if (value === undefined || value === null) continue;
      if (key.endsWith('_configured')) continue;

      // Do not wipe secrets when the admin leaves the password field blank.
      if (WRITE_ONLY_KEYS.has(key) && String(value).trim() === '') continue;

      await Setting.findOneAndUpdate(
        { key },
        { key, value: String(value) },
        { upsert: true, new: true }
      );
    }
    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
