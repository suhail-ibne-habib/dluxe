import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { sanitizeCmsHtml } = require('./sanitizeHtml.js');

describe('sanitizeCmsHtml', () => {
  it('passes through null and empty string', () => {
    expect(sanitizeCmsHtml(null)).toBe(null);
    expect(sanitizeCmsHtml('')).toBe('');
  });

  it('returns empty string for non-string input', () => {
    expect(sanitizeCmsHtml(123)).toBe('');
  });

  it('strips script tags from CMS HTML', () => {
    const dirty = '<p>Safe</p><script>alert(1)</script>';
    const result = sanitizeCmsHtml(dirty);
    expect(result).toContain('<p>Safe</p>');
    expect(result).not.toMatch(/<script/i);
  });

  it('blocks javascript: links', () => {
    const dirty = '<a href="javascript:alert(1)">x</a>';
    const result = sanitizeCmsHtml(dirty);
    expect(result).not.toMatch(/javascript:/i);
  });
});
