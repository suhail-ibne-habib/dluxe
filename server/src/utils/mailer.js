const nodemailer = require('nodemailer');
const { Setting } = require('../models');
require('dotenv').config();

async function getSettingsMap() {
  try {
    const rows = await Setting.find();
    const settings = {};
    rows.forEach((row) => {
      settings[row.key] = row.value;
    });
    return settings;
  } catch (e) {
    console.error('[MAILER] Warning: Failed to fetch settings from DB. Using .env fallback', e);
    return {};
  }
}

const getTransporter = async () => {
  const settings = await getSettingsMap();
  const host = settings.smtp_host || process.env.SMTP_HOST || 'smtp.gmail.com';
  const user = settings.smtp_user || process.env.SMTP_USER;
  const pass = (settings.smtp_pass || process.env.SMTP_PASS || '').replace(/^"|"$/g, '');

  console.log('[MAILER] Attempting connection with host:', host);
  console.log('[MAILER] SMTP User:', user);

  const allowInsecureTls =
    process.env.SMTP_TLS_INSECURE === 'true' && process.env.NODE_ENV !== 'production';

  return nodemailer.createTransport({
    host,
    port: 587,
    secure: false,
    auth: { user, pass },
    tls: { rejectUnauthorized: !allowInsecureTls },
  });
};

async function resolveMailFrom() {
  const settings = await getSettingsMap();
  return settings.mail_from || `"D'LUXE" <no-reply@dluxe.com>`;
}

const sendWelcomeEmail = async (email, name) => {
  const appOrigin = process.env.FRONTEND_URL || (process.env.CLIENT_ORIGIN || '').split(',')[0].trim() || 'http://localhost:3000';
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="text-align: center; padding: 20px 0; background-color: #111827;">
        <h1 style="color: #ffffff; margin: 0;">D'LUXE</h1>
      </div>
      <div style="padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
        <h2 style="color: #111827;">Welcome to D'LUXE, ${name}!</h2>
        <p style="font-size: 16px; line-height: 1.5; color: #4b5563;">
          Thank you for choosing D'LUXE for your airport concierge needs. Your booking inquiry has been received, and an account has been created for <strong>${email}</strong>.
        </p>
        <p style="font-size: 16px; line-height: 1.5; color: #4b5563;">
          For security, we never send passwords by email. Use &quot;Forgot password&quot; on the login page to set your password, or follow the password setup link if you received one.
        </p>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${appOrigin}/login" style="background-color: #ea580c; color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Access Your Account</a>
        </div>
      </div>
    </div>
  `;

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: await resolveMailFrom(),
      to: email,
      subject: "Welcome to D'LUXE — your account is ready",
      html: htmlContent,
    });
    console.log('[MAILER] Welcome email sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('[MAILER] Error sending welcome email:', error);
    return false;
  }
};

const sendPasswordResetEmail = async (email, name, url) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="text-align: center; padding: 20px 0; background-color: #111827;">
        <h1 style="color: #ffffff; margin: 0;">D'LUXE</h1>
      </div>
      <div style="padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
        <h2 style="color: #111827;">Set your password</h2>
        <p style="font-size: 16px; line-height: 1.5; color: #4b5563;">
          Hi ${name || 'there'}, click the button below to set a password for your D'LUXE account (${email}). This link expires soon and can only be used once.
        </p>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${url}" style="background-color: #ea580c; color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Set Password</a>
        </div>
        <p style="font-size: 13px; color: #6b7280; word-break: break-all;">If the button does not work, open this link:<br>${url}</p>
      </div>
    </div>
  `;

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: await resolveMailFrom(),
      to: email,
      subject: "Set your D'LUXE account password",
      html: htmlContent,
    });
    console.log('[MAILER] Password reset email sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('[MAILER] Error sending password reset email:', error);
    return false;
  }
};

const sendLeadEmail = async (email, serviceType, packages) => {
  const activePackages = packages || [];
  let packagesHtml = '';
  if (activePackages.length > 0) {
    packagesHtml = activePackages
      .map(
        (p) => `
      <div style="margin-bottom: 20px; padding: 15px; border-left: 4px solid #ea580c; background-color: #f9fafb;">
        <h4 style="margin: 0 0 5px 0; color: #111827; font-size: 16px;">${(p.name || '').toUpperCase()} <span style="float: right; color: #ea580c;">$${p.base_price || p.basePrice}</span></h4>
        <p style="margin: 0; color: #4b5563; font-size: 14px;">${p.description || 'Premium airport concierge experience.'}</p>
      </div>
    `
      )
      .join('');
  } else {
    packagesHtml =
      '<p style="color: #4b5563;">Our packages start from $474. Contact us for custom arrangements.</p>';
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="text-align: center; padding: 20px 0; background-color: #111827;">
        <h1 style="color: #ffffff; margin: 0;">D'LUXE</h1>
      </div>
      <div style="padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
        <h2 style="color: #111827;">Thank you for your inquiry!</h2>
        <p style="font-size: 16px; line-height: 1.5; color: #4b5563;">
          We have received your price check request for: <strong>${serviceType || 'VIP Concierge Service'}</strong>.
        </p>
        <div style="margin: 30px 0;">${packagesHtml}</div>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${process.env.FRONTEND_URL || (process.env.CLIENT_ORIGIN || '').split(',')[0].trim() || 'http://localhost:3000'}/" style="background-color: #ea580c; color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Complete Your Booking</a>
        </div>
      </div>
    </div>
  `;

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: await resolveMailFrom(),
      to: email,
      subject: "D'LUXE Package Pricing Details",
      html: htmlContent,
    });
    console.log('[MAILER] Lead inquiry email sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('[MAILER] Error sending lead inquiry email:', error);
    return false;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendLeadEmail,
};
