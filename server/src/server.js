require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectMongo } = require('./config/mongo');
const { initAuth } = require('./auth');
const { authLimiter } = require('./middleware/rateLimit');
const { sendError } = require('./utils/httpError');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

async function start() {
  const { client, db } = await connectMongo();
  const { ensureCatalogPackages } = require('./utils/ensureCatalog');
  await ensureCatalogPackages();
  const auth = await initAuth(db, client);
  const { toNodeHandler } = await import('better-auth/node');

  const app = express();

  app.use(
    cors({
      origin: CLIENT_ORIGINS,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: true,
    })
  );

  // Better Auth must run before body parsers
  app.all('/api/auth/*', authLimiter, toNodeHandler(auth));

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
  });

  app.use('/api/locations', require('./routes/locations'));
  app.use('/api/reservations', require('./routes/reservations'));
  app.use('/api/packages', require('./routes/packages'));
  app.use('/api/leads', require('./routes/leads'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api/user', require('./routes/user'));
  app.use('/api/settings', require('./routes/settings'));
  app.use('/api/airport-pages', require('./routes/airport_pages'));
  app.use('/api/testimonials', require('./routes/testimonials'));
  app.use('/api/airlines', require('./routes/airlines'));
  app.use('/api/rental-locations', require('./routes/rental_locations'));
  app.use('/api/rental-cars', require('./routes/rental_cars'));
  app.use('/api/car-service-fleet', require('./routes/car_service_fleet'));
  app.use('/api/tours', require('./routes/tours'));
  app.use('/api/rental-requests', require('./routes/rental_requests'));
  app.use('/api/car-service-requests', require('./routes/car_service_requests'));
  app.use('/api/tour-bookings', require('./routes/tour_bookings'));
  app.use('/api/charter-requests', require('./routes/charter_requests'));

  app.use((err, _req, res, _next) => {
    console.error(err.stack);
    sendError(res, 500, 'Something went wrong!', err);
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
