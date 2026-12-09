import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { isProd, sendError } = require('./httpError.js');

describe('isProd', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is false outside production', () => {
    vi.stubEnv('NODE_ENV', 'test');
    expect(isProd()).toBe(false);
  });

  it('is true in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(isProd()).toBe(true);
  });
});

describe('sendError', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function mockRes() {
    return {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
  }

  it('includes error detail outside production', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const res = mockRes();
    sendError(res, 500, 'Server error', new Error('db down'));
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Server error',
      error: 'db down',
    });
  });

  it('hides error detail in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const res = mockRes();
    sendError(res, 500, 'Server error', new Error('db down'));
    expect(res.json).toHaveBeenCalledWith({ message: 'Server error' });
  });
});
