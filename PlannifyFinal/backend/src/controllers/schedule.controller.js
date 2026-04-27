// ============================================================
// src/controllers/schedule.controller.js
// ============================================================
const { db, admin } = require('../config/firebase');

const addScheduleItem = async (req, res) => {
  const { eventId, startTime, endTime, title, description, assignedTo } = req.body;
  const ref = await db.collection('schedules').add({ eventId, startTime, endTime, title, description: description||'', assignedTo: assignedTo||'', isCompleted: false, order: Date.now(), createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const getEventSchedule = async (req, res) => {
  const [s, c] = await Promise.all([
    db.collection('schedules').where('eventId', '==', req.params.eventId).orderBy('order').get(),
    db.collection('checklist_items').where('eventId', '==', req.params.eventId).orderBy('createdAt').get(),
  ]);
  res.json({ success: true, data: { timeline: s.docs.map(d => ({ id: d.id, ...d.data() })), checklist: c.docs.map(d => ({ id: d.id, ...d.data() })) } });
};

const updateScheduleItem = async (req, res) => {
  await db.collection('schedules').doc(req.params.id).update({ ...req.body, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: 'Schedule item updated' });
};

const deleteScheduleItem = async (req, res) => {
  await db.collection('schedules').doc(req.params.id).delete();
  res.json({ success: true, message: 'Schedule item deleted' });
};

const addChecklistItem = async (req, res) => {
  const { eventId, task, dueDate, assignedTo } = req.body;
  const ref = await db.collection('checklist_items').add({ eventId, task, isDone: false, dueDate: dueDate||null, assignedTo: assignedTo||'', createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const toggleChecklistItem = async (req, res) => {
  const snap = await db.collection('checklist_items').doc(req.params.id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Item not found' });
  const newState = !snap.data().isDone;
  await db.collection('checklist_items').doc(req.params.id).update({ isDone: newState, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, data: { id: req.params.id, isDone: newState } });
};

module.exports = { addScheduleItem, getEventSchedule, updateScheduleItem, deleteScheduleItem, addChecklistItem, toggleChecklistItem };
