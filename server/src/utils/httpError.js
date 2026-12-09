function isProd() {
  return process.env.NODE_ENV === 'production';
}

/** JSON 5xx/4xx body that avoids leaking internals in production. */
function sendError(res, status, message, error) {
  const body = { message: message || 'Server error' };
  if (!isProd() && error) {
    body.error = typeof error === 'string' ? error : error.message || String(error);
  }
  return res.status(status).json(body);
}

module.exports = { sendError, isProd };
