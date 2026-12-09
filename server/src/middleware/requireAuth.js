async function getSessionFromRequest(req) {
  const { fromNodeHeaders } = await import('better-auth/node');
  const { getAuth } = require('../auth');
  const auth = getAuth();
  return auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
}

function requireAuth(req, res, next) {
  getSessionFromRequest(req)
    .then((session) => {
      if (!session) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      req.session = session;
      req.user = session.user;
      next();
    })
    .catch((err) => {
      console.error('Auth middleware error:', err);
      res.status(401).json({ message: 'Unauthorized' });
    });
}

function requireAdmin(req, res, next) {
  getSessionFromRequest(req)
    .then((session) => {
      if (!session) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      if (session.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      req.session = session;
      req.user = session.user;
      next();
    })
    .catch((err) => {
      console.error('Admin middleware error:', err);
      res.status(401).json({ message: 'Unauthorized' });
    });
}

module.exports = {
  getSessionFromRequest,
  requireAuth,
  requireAdmin,
};
