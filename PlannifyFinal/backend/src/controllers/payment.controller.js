// ============================================================
// src/controllers/payment.controller.js
// ============================================================
const { db, admin } = require('../config/firebase');

const initiateMpesaSTKPush = async (req, res) => {
  const { phone, amount, reference } = req.body;
  // Simulation — replace with real Daraja API call in production
  await new Promise(r => setTimeout(r, 500));
  const checkoutRequestId = `SIM-MPESA-${Date.now()}`;
  await db.collection('payments').add({ userId: req.user.uid, reference, phone, amount: Number(amount), method: 'mpesa', status: 'pending', checkoutRequestId, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: `STK Push sent to ${phone}. Enter your M-Pesa PIN.`, data: { checkoutRequestId } });
};

const mpesaCallback = async (req, res) => {
  const cb = req.body?.Body?.stkCallback;
  if (!cb) return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  const snap = await db.collection('payments').where('checkoutRequestId', '==', cb.CheckoutRequestID).limit(1).get();
  if (!snap.empty) {
    const status = cb.ResultCode === 0 ? 'completed' : 'failed';
    await snap.docs[0].ref.update({ status, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  }
  res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
};

const createStripePaymentIntent = async (req, res) => {
  const { amount, reference } = req.body;
  // Simulation — replace with real Stripe SDK call in production
  const paymentIntentId = `SIM-STRIPE-${Date.now()}`;
  await db.collection('payments').add({ userId: req.user.uid, reference, amount: Number(amount), method: 'stripe', status: 'pending', stripeIntentId: paymentIntentId, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, data: { clientSecret: `${paymentIntentId}_secret`, paymentIntentId } });
};

const stripeWebhook = async (req, res) => {
  res.status(200).json({ received: true });
};

const getPaymentHistory = async (req, res) => {
  const snap = await db.collection('payments').where('userId', '==', req.user.uid).orderBy('createdAt', 'desc').get();
  res.json({ success: true, count: snap.size, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
};

module.exports = { initiateMpesaSTKPush, mpesaCallback, createStripePaymentIntent, stripeWebhook, getPaymentHistory };
