require('dotenv').config();

let authInstance = null;

async function initAuth(db, client) {
  const { betterAuth } = await import('better-auth');
  const { mongodbAdapter } = await import('@better-auth/mongo-adapter');
  const { admin } = await import('better-auth/plugins');

  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:3000';
  const baseURL = process.env.BETTER_AUTH_URL || clientOrigin;

  authInstance = betterAuth({
    database: mongodbAdapter(db, { client }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: [clientOrigin],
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
