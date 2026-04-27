const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notification.controller');
const { authenticate, authorize } = require('../middleware/authenticate');

router.post('/send', authenticate, authorize('organizer','admin'), ctrl.sendNotification);
router.get('/my', authenticate, ctrl.getMyNotifications);
router.patch('/read-all', authenticate, ctrl.markAllAsRead);
router.patch('/:id/read', authenticate, ctrl.markAsRead);
router.delete('/:id', authenticate, ctrl.deleteNotification);
module.exports = router;
