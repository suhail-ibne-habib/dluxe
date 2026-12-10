/**
 * Accepts "example.com", "http://localhost:3000", or "https://example.com/"
 * and returns an absolute origin-style URL without a trailing slash.
 * Bare hosts default to https (http for localhost / 127.0.0.1).
 */
export function normalizeUrl(value, fallback = 'http://localhost:3000') {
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
