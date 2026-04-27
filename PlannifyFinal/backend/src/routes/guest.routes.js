const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/guest.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const validate = require('../middleware/validate');

router.post('/invite', authenticate, authorize('organizer','admin'), [body('eventId').notEmpty(), body('guests').isArray({min:1})], validate, ctrl.inviteGuests);
router.get('/event/:eventId', authenticate, authorize('organizer','admin'), ctrl.getEventGuests);
router.get('/event/:eventId/stats', authenticate, authorize('organizer','admin'), ctrl.getGuestStats);
router.patch('/:id/rsvp', [body('rsvpStatus').isIn(['confirmed','declined','maybe'])], validate, ctrl.updateRsvp);
router.delete('/:id', authenticate, authorize('organizer','admin'), ctrl.removeGuest);
module.exports = router;
