import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { bookingTotal, isRoundTrip } = require('./bookingPrice.js');

describe('bookingTotal', () => {
  it('multiplies one-way price by passengers', () => {
    expect(isRoundTrip('one-way')).toBe(false);
    expect(bookingTotal(395, 2, 'one-way')).toBe(790);
  });

  it('doubles roundtrip price and multiplies by passengers', () => {
    expect(isRoundTrip('round-trip')).toBe(true);
    expect(bookingTotal(395, 1, 'round-trip')).toBe(790);
    expect(bookingTotal(395, 3, 'roundtrip')).toBe(2370);
  });
});
