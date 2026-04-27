// ============================================================
// src/controllers/budget.controller.js
// ============================================================
const { db, admin } = require('../config/firebase');

const createBudget = async (req, res) => {
  const { eventId, totalBudget } = req.body;
  const evSnap = await db.collection('events').doc(eventId).get();
  if (!evSnap.exists) return res.status(404).json({ success: false, message: 'Event not found' });
  const ref = await db.collection('budgets').add({ eventId, eventTitle: evSnap.data().title, totalBudget: Number(totalBudget), totalSpent: 0, totalRevenue: 0, currency: 'KES', createdBy: req.user.uid, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const getEventBudget = async (req, res) => {
  const budgetSnap = await db.collection('budgets').where('eventId', '==', req.params.eventId).limit(1).get();
  if (budgetSnap.empty) return res.status(404).json({ success: false, message: 'No budget found' });
  const budget = { id: budgetSnap.docs[0].id, ...budgetSnap.docs[0].data() };
  const itemsSnap = await db.collection('budget_items').where('eventId', '==', req.params.eventId).orderBy('createdAt', 'desc').get();
  res.json({ success: true, data: { ...budget, items: itemsSnap.docs.map(d => ({ id: d.id, ...d.data() })) } });
};

const addExpenseItem = async (req, res) => {
  const { eventId, category, description, amount, paymentStatus = 'pending', vendor } = req.body;
  const ref = await db.collection('budget_items').add({ budgetId: req.params.id, eventId, category, description, amount: Number(amount), paymentStatus, vendor: vendor||'', createdAt: admin.firestore.FieldValue.serverTimestamp() });
  if (paymentStatus === 'paid') await db.collection('budgets').doc(req.params.id).update({ totalSpent: admin.firestore.FieldValue.increment(Number(amount)) });
  res.status(201).json({ success: true, data: { id: ref.id } });
};

const updateExpenseItem = async (req, res) => {
  await db.collection('budget_items').doc(req.params.id).update({ ...req.body, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  res.json({ success: true, message: 'Expense updated' });
};

const deleteExpenseItem = async (req, res) => {
  const snap = await db.collection('budget_items').doc(req.params.id).get();
  if (!snap.exists) return res.status(404).json({ success: false, message: 'Item not found' });
  const item = snap.data();
  if (item.paymentStatus === 'paid') await db.collection('budgets').doc(item.budgetId).update({ totalSpent: admin.firestore.FieldValue.increment(-item.amount) });
  await db.collection('budget_items').doc(req.params.id).delete();
  res.json({ success: true, message: 'Expense deleted' });
};

const getBudgetSummary = async (req, res) => {
  const budgetSnap = await db.collection('budgets').where('eventId', '==', req.params.eventId).limit(1).get();
  if (budgetSnap.empty) return res.status(404).json({ success: false, message: 'Budget not found' });
  const budget = budgetSnap.docs[0].data();
  const itemsSnap = await db.collection('budget_items').where('eventId', '==', req.params.eventId).get();
  const items = itemsSnap.docs.map(d => d.data());
  const byCategory = items.reduce((acc, i) => { if (!acc[i.category]) acc[i.category] = { total: 0, paid: 0 }; acc[i.category].total += i.amount; if (i.paymentStatus === 'paid') acc[i.category].paid += i.amount; return acc; }, {});
  res.json({ success: true, data: { totalBudget: budget.totalBudget, totalSpent: budget.totalSpent, remaining: budget.totalBudget - budget.totalSpent, usedPercent: budget.totalBudget ? Math.round((budget.totalSpent / budget.totalBudget) * 100) : 0, byCategory } });
};

module.exports = { createBudget, getEventBudget, addExpenseItem, updateExpenseItem, deleteExpenseItem, getBudgetSummary };
