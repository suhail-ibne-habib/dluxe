require('dotenv').config();

let authInstance = null;

async function initAuth(db, client) {
  const { betterAuth } = await import('better-auth');
  const { mongodbAdapter } = await import('@better-auth/mongo-adapter');
  const { admin } = await import('better-auth/plugins');

  // Tolerate env values without a protocol (e.g. "example.com").
  const normalizeOrigin = (value, fallback) => {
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
  };

  // CLIENT_ORIGIN may list several comma-separated origins (e.g. apex + www).
  const clientOrigins = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((o) => normalizeOrigin(o, ''))
    .filter(Boolean);
  if (clientOrigins.length === 0) clientOrigins.push('http://localhost:3000');

  const baseURL = normalizeOrigin(process.env.BETTER_AUTH_URL, clientOrigins[0]);

  authInstance = betterAuth({
    database: mongodbAdapter(db, { client }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: [...new Set([baseURL, ...clientOrigins])],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }) => {
        const { sendPasswordResetEmail } = require('./utils/mailer');
        // Fire-and-forget to avoid timing side channels on request-password-reset.
        void sendPasswordResetEmail(user.email, user.name, url);
      },
    },
    user: {
      additionalFields: {
        phone: {
          type: 'string',
          required: false,
        },
        isPasswordTemp: {
          type: 'boolean',
          required: false,
          defaultValue: false,
        },
      },
    },
    plugins: [admin()],
  });

  return authInstance;
}

function getAuth() {
  if (!authInstance) {
    throw new Error('Better Auth has not been initialized');
  }
  return authInstance;
}

module.exports = { initAuth, getAuth };
