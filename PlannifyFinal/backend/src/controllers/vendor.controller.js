// ============================================================
// src/controllers/vendor.controller.js
// ============================================================
const { db, admin } = require('../config/firebase');

const createVendor = async (req, res) => {
  const { name, serviceType, phone, email, description, website } = req.body;
  const ref = await db.collection('vendors').add({ name: name.trim(), serviceType: serviceType.trim(), phone, email: email.toLowerCase(), description: description||'', website: website||'', rating: 0, reviewCount: 0, isVerified: false, isActive: true, addedBy: req.user.uid, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const getAllVendors = async (req, res) => {
  let q = db.collection('vendors').where('isActive', '==', true);
  if (req.query.serviceType) q = q.where('serviceType', '==', req.query.serviceType);
  const snap = await q.get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const assignVendorToEvent = async (req, res) => {
  const { eventId, vendorId, contractAmount, notes } = req.body;
  const [ev, vn] = await Promise.all([db.collection('events').doc(eventId).get(), db.collection('vendors').doc(vendorId).get()]);
  if (!ev.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  if (!vn.exists) return res.status(404).json({ success: false, message: 'Vendor not found' });
  const ref = await db.collection('event_vendors').add({ eventId, eventTitle: ev.data().title, vendorId, vendorName: vn.data().name, vendorService: vn.data().serviceType, contractAmount: Number(contractAmount)||0, paymentStatus: 'pending', contractStatus: 'negotiating', notes: notes||'', assignedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const getEventVendors = async (req, res) => {
  const snap = await db.collection('event_vendors').where('eventId', '==', req.params.eventId).get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

const updateVendorAssignment = async (req, res) => {
  await db.collection('event_vendors').doc(req.params.id).update({ ...req.body, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: 'Vendor assignment updated' });
};

const removeVendorFromEvent = async (req, res) => {
  await db.collection('event_vendors').doc(req.params.id).delete();
  res.json({ success: true, message: 'Vendor removed from event' });
};

module.exports = { createVendor, getAllVendors, assignVendorToEvent, getEventVendors, updateVendorAssignment, removeVendorFromEvent };
