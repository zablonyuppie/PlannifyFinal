const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/budget.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const validate = require('../middleware/validate');

router.post('/', authenticate, authorize('organizer','admin'), [body('eventId').notEmpty(), body('totalBudget').isFloat({min:1})], validate, ctrl.createBudget);
router.get('/event/:eventId', authenticate, ctrl.getEventBudget);
router.get('/event/:eventId/summary', authenticate, ctrl.getBudgetSummary);
router.post('/:id/items', authenticate, authorize('organizer','admin'), ctrl.addExpenseItem);
router.put('/items/:id', authenticate, authorize('organizer','admin'), ctrl.updateExpenseItem);
router.delete('/items/:id', authenticate, authorize('organizer','admin'), ctrl.deleteExpenseItem);
module.exports = router;
