// ============================================================
// src/routes/auth.routes.js
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/authenticate');
const validate = require('../middleware/validate');

router.post('/register', [body('name').trim().notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })], validate, ctrl.register);
router.post('/login',      authenticate, ctrl.login);
router.get('/profile',     authenticate, ctrl.getProfile);
router.put('/profile',     authenticate, ctrl.updateProfile);
router.post('/logout',     authenticate, ctrl.logout);
router.post('/fcm-token',  authenticate, ctrl.saveFcmToken);
module.exports = router;
