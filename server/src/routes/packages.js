const express = require('express');
const router = express.Router();
const { Package, Reservation, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

async function attachStats(pkg) {
  const base = withId(pkg);
  const [totalOrders, revenue] = await Promise.all([
    Reservation.countDocuments({ packageId: pkg._id, status: { $ne: 'Cancelled' } }),
    Reservation.aggregate([
      { $match: { packageId: pkg._id, status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);
  return {
    ...base,
    totalOrders,
    totalRevenue: revenue[0]?.total || 0,
  };
}

async function getOptionalSession(req) {
  try {
    return await getSessionFromRequest(req);
  } catch (error) {
    console.error('Package session lookup failed:', error);
    return null;
  }
}

async function presentPackages(packages, isAdmin) {
  const plain = packages.map((pkg) => withId(pkg));
  if (!isAdmin) return plain;
  try {
    return await Promise.all(packages.map(attachStats));
  } catch (error) {
    console.error('Package stats lookup failed:', error);
    return plain;
  }
}

router.get('/', async (req, res) => {
  try {
    const session = await getOptionalSession(req);
    const isAdmin = session?.user?.role === 'admin';
    const packages = await Package.find().sort({ rankOrder: 1 });
    res.json(await presentPackages(packages, isAdmin));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const session = await getOptionalSession(req);
    const isAdmin = session?.user?.role === 'admin';
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ message: 'Package not found' });
    const [presented] = await presentPackages([pkg], isAdmin);
    res.json(presented);
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, basePrice, description, features, isActive, isPopular, rankOrder } = req.body;
    const created = await Package.create({
      name,
      basePrice,
      description,
      features: features || [],
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      isPopular: Boolean(isPopular),
      rankOrder: rankOrder || 0,
    });
    res.status(201).json({ id: String(created._id), message: 'Package created' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

async function updatePackage(req, res) {
  try {
    const data = req.body;
    const update = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.basePrice !== undefined) update.basePrice = data.basePrice;
    if (data.description !== undefined) update.description = data.description;
    if (data.features !== undefined) update.features = data.features;
    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
    if (data.isPopular !== undefined) update.isPopular = Boolean(data.isPopular);
    if (data.rankOrder !== undefined) update.rankOrder = data.rankOrder;
    if (data.order !== undefined && data.rankOrder === undefined) update.rankOrder = data.order;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No fields provided' });
    }

    await Package.findByIdAndUpdate(req.params.id, update);
    res.json({ message: 'Updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
}

router.put('/:id', requireAdmin, updatePackage);
router.patch('/:id', requireAdmin, updatePackage);

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Package.findByIdAndDelete(req.params.id);
    res.json({ message: 'Package deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
