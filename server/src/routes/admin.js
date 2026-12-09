const express = require('express');
const router = express.Router();
const { Transaction, Reservation, withId } = require('../models');
const { requireAdmin } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

router.use(requireAdmin);

router.get('/transactions', async (_req, res) => {
  try {
    const transactions = await Transaction.find().sort({ createdAt: -1 }).populate('reservationId');
    res.json(
      transactions.map((t) => {
        const base = withId(t);
        const reservation = t.reservationId;
        return {
          ...base,
          reservation_id: reservation?._id ? String(reservation._id) : String(t.reservationId),
          customer_name: reservation?.customerName,
          customer_email: reservation?.customerEmail,
          created_at: t.createdAt,
        };
      })
    );
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/transactions/refund', async (req, res) => {
  try {
    const { transactionId } = req.body;
    await Transaction.findByIdAndUpdate(transactionId, { status: 'Refunded' });
    res.json({ message: 'Refund successful' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/analytics/revenue', async (_req, res) => {
  try {
    const [agg] = await Reservation.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalBookings: { $sum: 1 },
        },
      },
    ]);
    const total = agg?.totalRevenue || 0;
    res.json([
      { name: 'Jan', total: 0 },
      { name: 'Feb', total: 0 },
      { name: 'Mar', total: 0 },
      { name: 'Apr', total: 0 },
      { name: 'May', total: 0 },
      { name: 'Jun', total },
    ]);
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.get('/customers', async (req, res) => {
  try {
    const { getNativeDb } = require('../config/mongo');
    const filter = { role: { $ne: 'admin' } };
    if (req.query.email) {
      filter.email = { $regex: String(req.query.email), $options: 'i' };
    }
    const users = await getNativeDb().collection('user').find(filter).limit(100).toArray();
    res.json(
      users.map((u) => ({
        ...u,
        _id: String(u.id || u._id),
        id: String(u.id || u._id),
        is_password_temp: u.isPasswordTemp,
      }))
    );
  } catch (error) {
    console.error('Customers list error:', error);
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
