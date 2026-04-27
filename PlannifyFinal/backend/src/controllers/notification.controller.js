// ============================================================
// src/controllers/notification.controller.js
// ============================================================
const { db, admin } = require('../config/firebase');

const sendNotification = async (req, res) => {
  const { userId, title, body, type = 'general', data } = req.body;
  if (!userId) return res.status(400).json({ success: false, message: 'userId required' });
  const ref = await db.collection('notifications').add({ userId, title, body, type, data: data||{}, isRead: false, sentBy: req.user.uid, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: 'Notification sent', data: { id: ref.id } });
};

const getMyNotifications = async (req, res) => {
  const { limit = 30 } = req.query;
  const snap = await db.collection('notifications').where('userId', '==', req.user.uid).orderBy('createdAt', 'desc').limit(Number(limit)).get();
  const notifications = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  res.json({ success: true, unreadCount: notifications.filter(n => !n.isRead).length, count: notifications.length, data: notifications });
};

const markAsRead = async (req, res) => {
  const snap = await db.collection('notifications').doc(req.params.id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Notification not found' });
  if (snap.data().userId !== req.user.uid) return res.status(403).json({ success: false, message: 'Forbidden' });
  await db.collection('notifications').doc(req.params.id).update({ isRead: true, readAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: 'Marked as read' });
};

const markAllAsRead = async (req, res) => {
  const snap = await db.collection('notifications').where('userId', '==', req.user.uid).where('isRead', '==', false).get();
  if (snap.empty) return res.json({ success: true, message: 'No unread notifications', updated: 0 });
  const batch = db.batch();
  snap.docs.forEach(d => batch.update(d.ref, { isRead: true, readAt: admin.firestore.FieldValue.serverTimestamp() }));
  await batch.commit();
  res.json({ success: true, message: `${snap.size} notifications marked as read`, updated: snap.size });
};

const deleteNotification = async (req, res) => {
  await db.collection('notifications').doc(req.params.id).delete();
  res.json({ success: true, message: 'Notification deleted' });
};

module.exports = { sendNotification, getMyNotifications, markAsRead, markAllAsRead, deleteNotification };
