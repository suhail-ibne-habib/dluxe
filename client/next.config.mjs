/** @type {import('next').NextConfig} */

// Tolerate env values without a protocol (e.g. "api.example.com").
function normalizeOrigin(value, fallback) {
  const raw = (value || '').trim();
  if (!raw) return fallback;
  const withProtocol = /^https?:\/\//i.test(raw)
    ? raw
    : `${/^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(raw) ? 'http' : 'https'}://${raw}`;
  try {
    new URL(withProtocol);
  } catch {
    return fallback;
  }
  return withProtocol.replace(/\/+$/, '');
}

const API_ORIGIN = normalizeOrigin(process.env.API_ORIGIN, 'http://localhost:5000');

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/auth/:path*',
        destination: `${API_ORIGIN}/api/auth/:path*`,
      },
      {
        source: '/api/locations',
        destination: `${API_ORIGIN}/api/locations`,
      },
      {
        source: '/api/locations/:path*',
        destination: `${API_ORIGIN}/api/locations/:path*`,
      },
      {
        source: '/api/packages',
        destination: `${API_ORIGIN}/api/packages`,
      },
      {
        source: '/api/packages/:path*',
        destination: `${API_ORIGIN}/api/packages/:path*`,
      },
      {
        source: '/api/testimonials',
        destination: `${API_ORIGIN}/api/testimonials`,
      },
      {
        source: '/api/testimonials/:path*',
        destination: `${API_ORIGIN}/api/testimonials/:path*`,
      },
      {
        source: '/api/settings',
        destination: `${API_ORIGIN}/api/settings`,
      },
      {
        source: '/api/settings/:path*',
        destination: `${API_ORIGIN}/api/settings/:path*`,
      },
      {
        source: '/api/reservations',
        destination: `${API_ORIGIN}/api/reservations`,
      },
      {
        source: '/api/reservations/:path*',
        destination: `${API_ORIGIN}/api/reservations/:path*`,
      },
      {
        source: '/api/leads',
        destination: `${API_ORIGIN}/api/leads`,
      },
      {
        source: '/api/leads/:path*',
        destination: `${API_ORIGIN}/api/leads/:path*`,
      },
      {
        source: '/api/airport-pages',
        destination: `${API_ORIGIN}/api/airport-pages`,
      },
      {
        source: '/api/airport-pages/:path*',
        destination: `${API_ORIGIN}/api/airport-pages/:path*`,
      },
      {
        source: '/api/admin/:path*',
        destination: `${API_ORIGIN}/api/admin/:path*`,
      },
      {
        source: '/api/user',
        destination: `${API_ORIGIN}/api/user`,
      },
      {
        source: '/api/user/:path*',
        destination: `${API_ORIGIN}/api/user/:path*`,
      },
      {
        source: '/api/airlines',
        destination: `${API_ORIGIN}/api/airlines`,
      },
      {
        source: '/api/airlines/:path*',
        destination: `${API_ORIGIN}/api/airlines/:path*`,
      },
      {
        source: '/api/rental-locations',
        destination: `${API_ORIGIN}/api/rental-locations`,
      },
      {
        source: '/api/rental-locations/:path*',
        destination: `${API_ORIGIN}/api/rental-locations/:path*`,
      },
      {
        source: '/api/rental-cars',
        destination: `${API_ORIGIN}/api/rental-cars`,
      },
      {
        source: '/api/rental-cars/:path*',
        destination: `${API_ORIGIN}/api/rental-cars/:path*`,
      },
      {
        source: '/api/car-service-fleet',
        destination: `${API_ORIGIN}/api/car-service-fleet`,
      },
      {
        source: '/api/car-service-fleet/:path*',
        destination: `${API_ORIGIN}/api/car-service-fleet/:path*`,
      },
      {
        source: '/api/tours',
        destination: `${API_ORIGIN}/api/tours`,
      },
      {
        source: '/api/tours/:path*',
        destination: `${API_ORIGIN}/api/tours/:path*`,
      },
      {
        source: '/api/rental-requests',
        destination: `${API_ORIGIN}/api/rental-requests`,
      },
      {
        source: '/api/rental-requests/:path*',
        destination: `${API_ORIGIN}/api/rental-requests/:path*`,
      },
      {
        source: '/api/car-service-requests',
        destination: `${API_ORIGIN}/api/car-service-requests`,
      },
      {
        source: '/api/car-service-requests/:path*',
        destination: `${API_ORIGIN}/api/car-service-requests/:path*`,
      },
      {
        source: '/api/tour-bookings',
        destination: `${API_ORIGIN}/api/tour-bookings`,
      },
      {
        source: '/api/tour-bookings/:path*',
        destination: `${API_ORIGIN}/api/tour-bookings/:path*`,
      },
      {
        source: '/api/charter-requests',
        destination: `${API_ORIGIN}/api/charter-requests`,
      },
      {
        source: '/api/charter-requests/:path*',
        destination: `${API_ORIGIN}/api/charter-requests/:path*`,
      },
    ];
  },
};

export default nextConfig;
