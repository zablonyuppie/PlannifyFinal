// ============================================================
// src/server.js — Entry point
// ============================================================

require('dotenv').config();
const app  = require('./app');
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ✦  Plannify Events — Backend API');
  console.log(`  ✦  Running on port ${PORT}`);
  console.log(`  ✦  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

process.on('SIGTERM', () => { server.close(() => process.exit(0)); });
process.on('SIGINT',  () => { server.close(() => process.exit(0)); });
process.on('unhandledRejection', (r) => console.error('Unhandled rejection:', r));

module.exports = server;
