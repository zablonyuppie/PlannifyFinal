const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/vendor.controller');
const { authenticate, authorize } = require('../middleware/authenticate');

router.post('/', authenticate, authorize('organizer','admin'), ctrl.createVendor);
router.get('/', authenticate, ctrl.getAllVendors);
router.post('/assign', authenticate, authorize('organizer','admin'), ctrl.assignVendorToEvent);
router.get('/event/:eventId', authenticate, ctrl.getEventVendors);
router.patch('/assign/:id', authenticate, authorize('organizer','admin'), ctrl.updateVendorAssignment);
router.delete('/assign/:id', authenticate, authorize('organizer','admin'), ctrl.removeVendorFromEvent);
module.exports = router;
