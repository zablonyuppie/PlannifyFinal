// ============================================================
// src/middleware/authenticate.js
// ============================================================

const { auth, db } = require('../config/firebase');

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized: No token provided.' });
    }
    const token   = header.split('Bearer ')[1].trim();
    const decoded = await auth.verifyIdToken(token, true);
    req.user      = decoded;

    const snap = await db.collection('users').doc(decoded.uid).get();
    if (snap.exists) req.userProfile = snap.data();

    next();
  } catch (err) {
    const msgs = {
      'auth/id-token-expired':  'Token has expired. Please sign in again.',
      'auth/id-token-revoked':  'Token has been revoked. Please sign in again.',
      'auth/argument-error':    'Malformed token.',
    };
    res.status(401).json({ success: false, message: msgs[err.code] || 'Unauthorized: Invalid token.' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  const role = req.userProfile?.role;
  if (!role || !roles.includes(role)) {
    return res.status(403).json({ success: false, message: `Forbidden: requires role ${roles.join(' or ')}` });
  }
  next();
};

module.exports = { authenticate, authorize };
