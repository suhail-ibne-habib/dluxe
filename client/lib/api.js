import { normalizeUrl } from '@/lib/normalize-url';

function getApiBaseUrl() {
  // Server actions run on the Next.js host and should call the same API origin
  // used by rewrites, not a public URL baked in at build time.
  if (typeof window === 'undefined' && process.env.API_ORIGIN) {
    return normalizeUrl(process.env.API_ORIGIN, 'http://localhost:5000');
  }
  return normalizeUrl(process.env.NEXT_PUBLIC_API_URL, 'http://localhost:5000/api');
}

export const API_BASE_URL = getApiBaseUrl();

function resolveUrl(endpoint) {
  const base = getApiBaseUrl().replace(/\/$/, '');
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  // Support both ".../api" base and bare origin
  if (base.endsWith('/api')) {
    return `${base}${path}`;
  }
  return `${base}/api${path}`;
}

export async function fetchAPI(endpoint, options = {}) {
  const url = resolveUrl(endpoint);

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    ...options,
  };

  const response = await fetch(url, defaultOptions);

  if (!response.ok) {
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Server Error: ${text.slice(0, 500)}`);
    }
    throw new Error(data.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}
