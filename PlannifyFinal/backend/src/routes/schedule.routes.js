const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/schedule.controller');
const { authenticate, authorize } = require('../middleware/authenticate');

router.post('/', authenticate, authorize('organizer','admin'), ctrl.addScheduleItem);
router.get('/event/:eventId', authenticate, ctrl.getEventSchedule);
router.put('/:id', authenticate, authorize('organizer','admin'), ctrl.updateScheduleItem);
router.delete('/:id', authenticate, authorize('organizer','admin'), ctrl.deleteScheduleItem);
router.post('/checklist', authenticate, authorize('organizer','admin'), ctrl.addChecklistItem);
router.patch('/checklist/:id', authenticate, ctrl.toggleChecklistItem);
module.exports = router;
