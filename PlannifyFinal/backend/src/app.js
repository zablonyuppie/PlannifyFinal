// ============================================================
// src/app.js — Express app setup
// ============================================================

require('express-async-errors');
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const authRoutes         = require('./routes/auth.routes');
const eventRoutes        = require('./routes/event.routes');
const ticketRoutes       = require('./routes/ticket.routes');
const guestRoutes        = require('./routes/guest.routes');
const vendorRoutes       = require('./routes/vendor.routes');
const budgetRoutes       = require('./routes/budget.routes');
const paymentRoutes      = require('./routes/payment.routes');
const notificationRoutes = require('./routes/notification.routes');
const scheduleRoutes     = require('./routes/schedule.routes');
const adminRoutes        = require('./routes/admin.routes');
const errorHandler       = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:8081', 'http://localhost:19006', process.env.FRONTEND_URL].filter(Boolean),
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'Plannify Events API', version: '1.0.0', uptime: process.uptime() }));

// Routes
app.use('/api/v1/auth',          authRoutes);
app.use('/api/v1/events',        eventRoutes);
app.use('/api/v1/tickets',       ticketRoutes);
app.use('/api/v1/guests',        guestRoutes);
app.use('/api/v1/vendors',       vendorRoutes);
app.use('/api/v1/budgets',       budgetRoutes);
app.use('/api/v1/payments',      paymentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/schedules',     scheduleRoutes);
app.use('/api/v1/admin',         adminRoutes);

// 404
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found` }));

// Global error handler
app.use(errorHandler);

module.exports = app;
