// ============================================================
// src/controllers/admin.controller.js
// ============================================================
const { db, auth, admin } = require('../config/firebase');

const getDashboard = async (req, res) => {
  const [u, e, t] = await Promise.all([db.collection('users').get(), db.collection('events').get(), db.collection('tickets').where('status', '==', 'confirmed').get()]);
  const users = u.docs.map(d => d.data()); const events = e.docs.map(d => d.data()); const tickets = t.docs.map(d => d.data());
  res.json({ success: true, data: {
    users:   { total: users.length, organizers: users.filter(u=>u.role==='organizer').length, attendees: users.filter(u=>u.role==='attendee').length },
    events:  { total: events.length, active: events.filter(e=>e.status==='active').length, cancelled: events.filter(e=>e.status==='cancelled').length },
    tickets: { total: tickets.length, totalRevenue: tickets.reduce((s,t)=>s+(t.totalAmount||0),0) },
  }});
};

const getAllUsers = async (req, res) => {
  const { role, limit = 50 } = req.query;
  let q = db.collection('users').limit(Number(limit));
  if (role) q = q.where('role', '==', role);
  const snap = await q.get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => { const { fcmTokens, ...safe } = d.data(); return { id: d.id, ...safe }; }) });
};

const changeUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['attendee','organizer','admin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
  await db.collection('users').doc(req.params.id).update({ role });
  await auth.setCustomUserClaims(req.params.id, { role });
  await db.collection('audit_logs').add({ adminId: req.user.uid, action: 'ROLE_CHANGED', details: `User ${req.params.id} → ${role}`, timestamp: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `Role updated to ${role}` });
};

const setUserStatus = async (req, res) => {
  const { isActive } = req.body;
  await db.collection('users').doc(req.params.id).update({ isActive: Boolean(isActive) });
  await auth.updateUser(req.params.id, { disabled: !isActive });
  res.json({ success: true, message: `User ${isActive ? 'activated' : 'deactivated'}` });
};

const getAllEventsAdmin = async (req, res) => {
  let q = db.collection('events').orderBy('createdAt', 'desc').limit(100);
  if (req.query.status) q = q.where('status', '==', req.query.status);
  const snap = await q.get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const approveEvent = async (req, res) => {
  const { approved, reason } = req.body;
  const status = approved ? 'active' : 'cancelled';
  await db.collection('events').doc(req.params.id).update({ status, adminReviewed: true, adminReviewNote: reason||'' });
  await db.collection('audit_logs').add({ adminId: req.user.uid, action: approved ? 'EVENT_APPROVED' : 'EVENT_REJECTED', details: `Event ${req.params.id}: ${reason||''}`, timestamp: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `Event ${approved ? 'approved' : 'rejected'}` });
};

const getAuditLogs = async (req, res) => {
  const snap = await db.collection('audit_logs').orderBy('timestamp', 'desc').limit(50).get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const getAnalytics = async (req, res) => {
  const [t, e] = await Promise.all([db.collection('tickets').where('status','==','confirmed').get(), db.collection('events').where('status','==','active').get()]);
  const tickets = t.docs.map(d=>d.data()); const events = e.docs.map(d=>d.data());
  const totalRevenue = tickets.reduce((s,t)=>s+(t.totalAmount||0),0);
  const byMethod = tickets.reduce((a,t)=>{ a[t.paymentMethod||'unknown']=(a[t.paymentMethod||'unknown']||0)+t.totalAmount; return a; }, {});
  res.json({ success: true, data: { totalRevenue, totalTickets: tickets.length, totalEvents: events.length, avgTicketPrice: tickets.length ? Math.round(totalRevenue/tickets.length) : 0, revenueByMethod: byMethod } });
};

module.exports = { getDashboard, getAllUsers, changeUserRole, setUserStatus, getAllEventsAdmin, approveEvent, getAuditLogs, getAnalytics };
