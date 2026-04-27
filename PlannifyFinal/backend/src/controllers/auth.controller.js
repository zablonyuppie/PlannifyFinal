// ============================================================
// src/controllers/auth.controller.js
// ============================================================

const { auth, db, admin } = require('../config/firebase');

const register = async (req, res) => {
  const { name, email, password, phone, role = 'attendee' } = req.body;
  if (!['attendee','organizer','admin'].includes(role))
    return res.status(400).json({ success: false, message: 'Invalid role' });

  const user = await auth.createUser({ email, password, displayName: name });
  await auth.setCustomUserClaims(user.uid, { role });
  await db.collection('users').doc(user.uid).set({
    uid: user.uid, name, email, phone: phone||'', role, bio:'', fcmTokens:[],
    createdAt: admin.firestore.FieldValue.serverTimestamp(), isActive: true,
  });
  res.status(201).json({ success: true, message: 'Account created', data: { uid: user.uid, name, email, role } });
};

const login = async (req, res) => {
  const snap = await db.collection('users').doc(req.user.uid).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Profile not found' });
  await db.collection('users').doc(req.user.uid).update({ lastLoginAt: admin.firestore.FieldValue.serverTimestamp() });
  const { fcmTokens, ...profile } = snap.data();
  res.json({ success: true, data: profile });
};

const getProfile = async (req, res) => {
  const snap = await db.collection('users').doc(req.user.uid).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Profile not found' });
  const { fcmTokens, ...safe } = snap.data();
  res.json({ success: true, data: safe });
};

const updateProfile = async (req, res) => {
  const { name, phone, bio } = req.body;
  const updates = { updatedAt: admin.firestore.FieldValue.serverTimestamp() };
  if (name  !== undefined) { updates.name  = name;  await auth.updateUser(req.user.uid, { displayName: name }); }
  if (phone !== undefined) updates.phone = phone;
  if (bio   !== undefined) updates.bio   = bio;
  await db.collection('users').doc(req.user.uid).update(updates);
  res.json({ success: true, message: 'Profile updated', data: updates });
};

const logout = async (req, res) => {
  await auth.revokeRefreshTokens(req.user.uid);
  res.json({ success: true, message: 'Logged out successfully' });
};

const saveFcmToken = async (req, res) => {
  const { fcmToken } = req.body;
  if (!fcmToken) return res.status(400).json({ success: false, message: 'fcmToken required' });
  await db.collection('users').doc(req.user.uid).update({
    fcmTokens: admin.firestore.FieldValue.arrayUnion(fcmToken),
  });
  res.json({ success: true, message: 'FCM token saved' });
};

module.exports = { register, login, getProfile, updateProfile, logout, saveFcmToken };
