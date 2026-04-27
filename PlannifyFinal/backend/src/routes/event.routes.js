// src/routes/event.routes.js
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/event.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const validate = require('../middleware/validate');

router.get('/',              authenticate, ctrl.getAllEvents);
router.get('/my',            authenticate, authorize('organizer','admin'), ctrl.getMyEvents);
router.get('/:id',           authenticate, ctrl.getEventById);
router.get('/:id/stats',     authenticate, ctrl.getEventStats);
router.post('/',             authenticate, authorize('organizer','admin'), [body('title').trim().notEmpty(), body('totalTickets').isInt({min:1}), body('ticketPrice').isFloat({min:0})], validate, ctrl.createEvent);
router.put('/:id',           authenticate, authorize('organizer','admin'), ctrl.updateEvent);
router.delete('/:id',        authenticate, authorize('organizer','admin'), ctrl.deleteEvent);
router.patch('/:id/status',  authenticate, authorize('organizer','admin'), ctrl.updateEventStatus);
module.exports = router;
