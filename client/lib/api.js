import { normalizeUrl } from '@/lib/normalize-url';

export const API_BASE_URL = normalizeUrl(process.env.NEXT_PUBLIC_API_URL, 'http://localhost:5000/api');

function resolveUrl(endpoint) {
  const base = API_BASE_URL.replace(/\/$/, '');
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
