const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/authenticate');

router.post('/mpesa/stkpush', authenticate, ctrl.initiateMpesaSTKPush);
router.post('/mpesa/callback', ctrl.mpesaCallback);
router.post('/stripe/intent', authenticate, ctrl.createStripePaymentIntent);
router.post('/stripe/webhook', ctrl.stripeWebhook);
router.get('/history', authenticate, ctrl.getPaymentHistory);
module.exports = router;
