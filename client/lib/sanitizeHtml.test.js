import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from './sanitizeHtml';

describe('sanitizeHtml (SSR / Node)', () => {
  it('returns empty string for non-string input', () => {
    expect(sanitizeHtml(null)).toBe('');
    expect(sanitizeHtml(undefined)).toBe('');
    expect(sanitizeHtml(42)).toBe('');
  });

  it('strips script tags', () => {
    const dirty = '<p>Hello</p><script>alert(1)</script>';
    expect(sanitizeHtml(dirty)).toBe('<p>Hello</p>');
  });

  it('strips javascript: hrefs', () => {
    const dirty = '<a href="javascript:alert(1)">click</a>';
    expect(sanitizeHtml(dirty)).not.toMatch(/javascript:/i);
  });

  it('keeps safe markup', () => {
    const clean = '<p class="lead">VIP lounge</p>';
    expect(sanitizeHtml(clean)).toBe(clean);
  });
});
