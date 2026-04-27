// ============================================================
// src/controllers/ticket.controller.js
// ============================================================

const { db, admin } = require('../config/firebase');
const QRCode = require('qrcode');

const bookTicket = async (req, res) => {
  const { eventId, quantity = 1, paymentMethod, ticketType = 'regular' } = req.body;
  const user = req.userProfile;
  const qty  = Number(quantity);
  const eventRef  = db.collection('events').doc(eventId);
  const ticketRef = db.collection('tickets').doc();
  let eventData;

  await db.runTransaction(async (t) => {
    const ev = await t.get(eventRef);
    if (!ev.exists) throw Object.assign(new Error('Event not found'), { statusCode: 404 });
    eventData = ev.data();
    if (eventData.status !== 'active') throw Object.assign(new Error('Event is not accepting bookings'), { statusCode: 400 });
    if (eventData.availableTickets < qty) throw Object.assign(new Error(`Only ${eventData.availableTickets} ticket(s) remaining`), { statusCode: 409 });
    const total = eventData.ticketPrice * qty;
    t.update(eventRef, { availableTickets: admin.firestore.FieldValue.increment(-qty), ticketsSold: admin.firestore.FieldValue.increment(qty) });
    t.set(ticketRef, {
      id: ticketRef.id, eventId, eventTitle: eventData.title, eventDate: eventData.date, eventVenue: eventData.venue,
      userId: user.uid, userName: user.name, userEmail: user.email, userPhone: user.phone||'',
      quantity: qty, ticketType, totalAmount: total, ticketPrice: eventData.ticketPrice, paymentMethod,
      status: 'pending', paymentStatus: 'pending',
      bookingRef: `PLN-${Date.now().toString(36).toUpperCase()}`,
      qrCode: null, qrCodeBase64: null,
      bookedAt: admin.firestore.FieldValue.serverTimestamp(), updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  const total       = eventData.ticketPrice * qty;
  const qrPayload   = JSON.stringify({ ticketId: ticketRef.id, eventId, userId: user.uid });
  const qrCodeBase64 = await QRCode.toDataURL(qrPayload, { errorCorrectionLevel: 'H', type: 'image/png', width: 300 });

  await ticketRef.update({
    status: 'confirmed', paymentStatus: 'completed',
    transactionId: `SIM-${Date.now()}`,
    qrCode: qrPayload, qrCodeBase64,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection('events').doc(eventId).update({ totalRevenue: admin.firestore.FieldValue.increment(total) });

  const final = await ticketRef.get();
  res.status(201).json({ success: true, message: 'Ticket booked!', data: { id: final.id, ...final.data() } });
};

const getMyTickets = async (req, res) => {
  const snap = await db.collection('tickets').where('userId', '==', req.user.uid).orderBy('bookedAt', 'desc').get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const getTicketById = async (req, res) => {
  const snap = await db.collection('tickets').doc(req.params.id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Ticket not found' });
  if (snap.data().userId !== req.user.uid && req.userProfile.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Forbidden' });
  res.json({ success: true, data: { id: snap.id, ...snap.data() } });
};

const getEventTickets = async (req, res) => {
  const { eventId } = req.params;
  const ev = await db.collection('events').doc(eventId).get();
  if (!ev.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (ev.data().organizerId !== req.userProfile.uid && req.userProfile.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Forbidden' });
  const snap = await db.collection('tickets').where('eventId', '==', eventId).orderBy('bookedAt', 'desc').get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const cancelTicket = async (req, res) => {
  const { id } = req.params;
  const tkSnap = await db.collection('tickets').doc(id).get();
  if (!tkSnap.exists) return res.status(404).json({ success: false, message: 'Ticket not found' });
  const tk = tkSnap.data();
  if (tk.userId !== req.user.uid && req.userProfile.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
  if (tk.status === 'cancelled') return res.status(400).json({ success: false, message: 'Already cancelled' });
  if (tk.status === 'used')      return res.status(400).json({ success: false, message: 'Cannot cancel used ticket' });

  await db.runTransaction(async (t) => {
    t.update(db.collection('events').doc(tk.eventId), {
      availableTickets: admin.firestore.FieldValue.increment(tk.quantity),
      ticketsSold:      admin.firestore.FieldValue.increment(-tk.quantity),
      totalRevenue:     admin.firestore.FieldValue.increment(-tk.totalAmount),
    });
    t.update(db.collection('tickets').doc(id), { status: 'cancelled', cancelledAt: admin.firestore.FieldValue.serverTimestamp() });
  });
  res.json({ success: true, message: 'Ticket cancelled' });
};

const checkInTicket = async (req, res) => {
  const { id } = req.params;
  const snap = await db.collection('tickets').doc(id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Ticket not found' });
  const tk = snap.data();
  if (tk.status === 'used')      return res.status(409).json({ success: false, message: '⚠️ Ticket already used for entry' });
  if (tk.status !== 'confirmed') return res.status(400).json({ success: false, message: `Cannot check in ticket with status: ${tk.status}` });
  await db.collection('tickets').doc(id).update({ status: 'used', checkedInAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `✅ Check-in successful for ${tk.userName}`, data: { guestName: tk.userName, ticketType: tk.ticketType, quantity: tk.quantity } });
};

module.exports = { bookTicket, getMyTickets, getTicketById, getEventTickets, cancelTicket, checkInTicket };
