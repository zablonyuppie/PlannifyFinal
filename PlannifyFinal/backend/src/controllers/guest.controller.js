// ============================================================
// src/controllers/guest.controller.js
// ============================================================

const { db, admin } = require('../config/firebase');

const inviteGuests = async (req, res) => {
  const { eventId, guests } = req.body;
  const user = req.userProfile;
  const evSnap = await db.collection('events').doc(eventId).get();
  if (!evSnap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (evSnap.data().organizerId !== user.uid && user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
  const ev = evSnap.data();
  const batch = db.batch();
  const added = [];
  for (const g of guests) {
    const ref = db.collection('guests').doc();
    const data = { id: ref.id, eventId, eventTitle: ev.title, eventDate: ev.date, name: g.name.trim(), email: g.email.trim().toLowerCase(), phone: g.phone||'', tableNumber: g.tableNumber||null, ticketType: g.ticketType||'regular', rsvpStatus: 'pending', invitedBy: user.uid, invitedAt: admin.firestore.FieldValue.serverTimestamp(), rsvpUpdatedAt: null };
    batch.set(ref, data);
    added.push(data);
  }
  await batch.commit();
  res.status(201).json({ success: true, message: `${added.length} guest(s) invited`, data: added });
};

const getEventGuests = async (req, res) => {
  const { eventId } = req.params; const { rsvpStatus } = req.query;
  const evSnap = await db.collection('events').doc(eventId).get();
  if (!evSnap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (evSnap.data().organizerId !== req.userProfile.uid && req.userProfile.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
  let q = db.collection('guests').where('eventId', '==', eventId);
  if (rsvpStatus) q = q.where('rsvpStatus', '==', rsvpStatus);
  const snap = await q.get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const updateRsvp = async (req, res) => {
  const { id } = req.params; const { rsvpStatus } = req.body;
  if (!['confirmed','declined','maybe'].includes(rsvpStatus)) return res.status(400).json({ success: false, message: 'Invalid RSVP status' });
  const snap = await db.collection('guests').doc(id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Guest not found' });
  await db.collection('guests').doc(id).update({ rsvpStatus, rsvpUpdatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `RSVP updated to "${rsvpStatus}"`, data: { id, rsvpStatus } });
};

const removeGuest = async (req, res) => {
  await db.collection('guests').doc(req.params.id).delete();
  res.json({ success: true, message: 'Guest removed' });
};

const getGuestStats = async (req, res) => {
  const snap   = await db.collection('guests').where('eventId', '==', req.params.eventId).get();
  const guests = snap.docs.map(d => d.data());
  res.json({ success: true, data: { total: guests.length, confirmed: guests.filter(g => g.rsvpStatus==='confirmed').length, declined: guests.filter(g => g.rsvpStatus==='declined').length, pending: guests.filter(g => g.rsvpStatus==='pending').length } });
};

module.exports = { inviteGuests, getEventGuests, updateRsvp, removeGuest, getGuestStats };
