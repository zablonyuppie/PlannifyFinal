const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/authenticate');

const adminOnly = [authenticate, authorize('admin')];
router.get('/dashboard',           ...adminOnly, ctrl.getDashboard);
router.get('/users',               ...adminOnly, ctrl.getAllUsers);
router.patch('/users/:id/role',    ...adminOnly, ctrl.changeUserRole);
router.patch('/users/:id/status',  ...adminOnly, ctrl.setUserStatus);
router.get('/events',              ...adminOnly, ctrl.getAllEventsAdmin);
router.patch('/events/:id/approve',...adminOnly, ctrl.approveEvent);
router.get('/logs',                ...adminOnly, ctrl.getAuditLogs);
router.get('/analytics',           ...adminOnly, ctrl.getAnalytics);
module.exports = router;
