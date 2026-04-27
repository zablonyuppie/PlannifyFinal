// ============================================================
// src/controllers/event.controller.js
// ============================================================

const { db, admin } = require('../config/firebase');
const col = () => db.collection('events');

const createEvent = async (req, res) => {
  const { title, description, date, time, venue, locationCoordinates, category, ticketPrice, totalTickets, imageUrl } = req.body;
  const org = req.userProfile;
  const ref = await col().add({
    title: title.trim(), description: description.trim(),
    date: admin.firestore.Timestamp.fromDate(new Date(date)),
    time, venue: venue.trim(),
    locationCoordinates: locationCoordinates || null,
    category: category || 'other',
    ticketPrice: Number(ticketPrice) || 0,
    totalTickets: Number(totalTickets),
    availableTickets: Number(totalTickets),
    imageUrl: imageUrl || null,
    organizerId: org.uid, organizerName: org.name, organizerEmail: org.email,
    status: 'active', ticketsSold: 0, totalRevenue: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  res.status(201).json({ success: true, message: 'Event created', data: { id: ref.id } });
};

const getAllEvents = async (req, res) => {
  const { category, search, limit = 50 } = req.query;
  let q = col().where('status', '==', 'active').orderBy('createdAt', 'desc').limit(Number(limit));
  if (category && category !== 'all') q = q.where('category', '==', category);
  const snap = await q.get();
  let events = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  if (search) {
    const t = search.toLowerCase();
    events = events.filter(e => e.title?.toLowerCase().includes(t) || e.venue?.toLowerCase().includes(t) || e.description?.toLowerCase().includes(t));
  }
  res.json({ success: true, count: events.length, data: events });
};

const getEventById = async (req, res) => {
  const snap = await col().doc(req.params.id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  res.json({ success: true, data: { id: snap.id, ...snap.data() } });
};

const updateEvent = async (req, res) => {
  const { id } = req.params;
  const snap   = await col().doc(id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (snap.data().organizerId !== req.userProfile.uid && req.userProfile.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Forbidden' });
  const allowed = ['title','description','date','time','venue','locationCoordinates','category','ticketPrice','totalTickets','imageUrl'];
  const updates = { updatedAt: admin.firestore.FieldValue.serverTimestamp() };
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = f === 'date' ? admin.firestore.Timestamp.fromDate(new Date(req.body[f])) : req.body[f]; });
  await col().doc(id).update(updates);
  res.json({ success: true, message: 'Event updated', data: { id, ...updates } });
};

const deleteEvent = async (req, res) => {
  const { id } = req.params;
  const snap   = await col().doc(id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (snap.data().organizerId !== req.userProfile.uid && req.userProfile.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Forbidden' });
  await col().doc(id).delete();
  res.json({ success: true, message: 'Event deleted' });
};

const getMyEvents = async (req, res) => {
  const snap = await col().where('organizerId', '==', req.user.uid).orderBy('createdAt', 'desc').get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const updateEventStatus = async (req, res) => {
  const { id } = req.params; const { status } = req.body;
  const valid = ['active','draft','cancelled','completed'];
  if (!valid.includes(status)) return res.status(400).json({ success: false, message: `Status must be: ${valid.join(', ')}` });
  const snap = await col().doc(id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (snap.data().organizerId !== req.userProfile.uid && req.userProfile.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Forbidden' });
  await col().doc(id).update({ status, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `Event status updated to "${status}"`, data: { id, status } });
};

const getEventStats = async (req, res) => {
  const { id } = req.params;
  const [evSnap, tkSnap, gSnap] = await Promise.all([
    col().doc(id).get(),
    db.collection('tickets').where('eventId', '==', id).get(),
    db.collection('guests').where('eventId', '==', id).get(),
  ]);
  if (!evSnap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  const ev  = evSnap.data();
  const tks = tkSnap.docs.map(d => d.data());
  const gs  = gSnap.docs.map(d => d.data());
  const confirmed = tks.filter(t => t.status === 'confirmed').length;
  const revenue   = tks.filter(t => t.paymentStatus === 'completed').reduce((s, t) => s + (t.totalAmount || 0), 0);
  res.json({ success: true, data: {
    eventId: id, title: ev.title,
    totalTickets: ev.totalTickets, availableTickets: ev.availableTickets,
    ticketsSold: confirmed, totalRevenue: revenue,
    occupancyRate: ev.totalTickets ? Math.round((confirmed / ev.totalTickets) * 100) : 0,
    guestStats: {
      total: gs.length,
      confirmed: gs.filter(g => g.rsvpStatus === 'confirmed').length,
      declined:  gs.filter(g => g.rsvpStatus === 'declined').length,
      pending:   gs.filter(g => g.rsvpStatus === 'pending').length,
    },
  }});
};

module.exports = { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent, getMyEvents, updateEventStatus, getEventStats };
