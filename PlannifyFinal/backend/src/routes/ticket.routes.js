const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/ticket.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const validate = require('../middleware/validate');

router.post('/book', authenticate, [body('eventId').notEmpty(), body('quantity').isInt({min:1,max:10}), body('paymentMethod').isIn(['mpesa','stripe','paypal','free'])], validate, ctrl.bookTicket);
router.get('/my', authenticate, ctrl.getMyTickets);
router.get('/event/:eventId', authenticate, authorize('organizer','admin'), ctrl.getEventTickets);
router.get('/:id', authenticate, ctrl.getTicketById);
router.patch('/:id/cancel', authenticate, ctrl.cancelTicket);
router.post('/:id/checkin', authenticate, authorize('organizer','admin'), ctrl.checkInTicket);
module.exports = router;
