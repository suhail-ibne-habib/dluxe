const express = require('express');
const router = express.Router();
const { Lead, Package, Airport, withId } = require('../models');
const { sendLeadEmail } = require('../utils/mailer');
const { requireAdmin } = require('../middleware/requireAuth');
const { leadsLimiter } = require('../middleware/rateLimit');
const { sendError } = require('../utils/httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads.map((l) => ({ ...withId(l), service_type: l.serviceType, created_at: l.createdAt })));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:id', requireAdmin, async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ ...withId(lead), service_type: lead.serviceType, created_at: lead.createdAt });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', leadsLimiter, async (req, res) => {
  try {
    const data = req.body || {};
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'A valid email is required' });
    }

    const created = await Lead.create({
      email,
      airport: data.airport,
      serviceType: data.serviceType || data.service_type,
      date: data.date,
      passengers: data.passengers,
      status: 'Inquiry',
    });

    try {
      let activePackages = await Package.find({ isActive: true });

      if (data.airport) {
        const airport = await Airport.findOne({ name: data.airport });
        if (airport) {
          const excluded = new Set((airport.excludedPackages || []).map(String));
          const priceMap = new Map(
            (airport.customPricing || []).map((p) => [String(p.packageId), p.customPrice])
          );
          activePackages = activePackages
            .filter((p) => !excluded.has(String(p._id)))
            .map((p) => ({
              ...withId(p),
              name: p.name,
              base_price: priceMap.has(String(p._id)) ? priceMap.get(String(p._id)) : p.basePrice,
              description: p.description,
              features: p.features,
            }));
        } else {
          activePackages = activePackages.map((p) => ({
            ...withId(p),
            base_price: p.basePrice,
          }));
        }
      } else {
        activePackages = activePackages.map((p) => ({
          ...withId(p),
          base_price: p.basePrice,
        }));
      }

      await sendLeadEmail(email, data.serviceType || data.service_type, activePackages);
    } catch (mailError) {
      console.error('Lead Mailer error:', mailError);
    }

    res.status(201).json({ id: String(created._id), message: 'Lead added successfully' });
  } catch (error) {
    console.error('Lead error:', error);
    sendError(res, 500, 'Server error', error);
  }
});

async function updateLead(req, res) {
  try {
    await Lead.findByIdAndUpdate(req.params.id, { status: req.body.status });
    res.json({ message: 'Lead updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updateLead);
router.patch('/:id', requireAdmin, updateLead);

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
