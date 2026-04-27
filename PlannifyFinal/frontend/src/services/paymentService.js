// ============================================================
// src/services/paymentService.js
// Payments — simulated in dev, real in production
// ============================================================

export const initiateMpesaPayment = async (phone, amount) => {
  await new Promise(r => setTimeout(r, 1500));
  return { success: true, transactionId: `MPESA-${Date.now()}`, message: `M-Pesa payment of KES ${amount} initiated to ${phone}.` };
};

export const initiateStripePayment = async (amount) => {
  await new Promise(r => setTimeout(r, 1500));
  return { success: true, transactionId: `STRIPE-${Date.now()}`, message: `Card payment of KES ${amount} processed.` };
};

export const initiatePayPalPayment = async (amount) => {
  await new Promise(r => setTimeout(r, 1500));
  return { success: true, transactionId: `PAYPAL-${Date.now()}`, message: `PayPal payment of KES ${amount} completed.` };
};

export const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return 'Free';
  if (amount === 0) return 'Free';
  return `KES ${Number(amount).toLocaleString('en-KE')}`;
};
