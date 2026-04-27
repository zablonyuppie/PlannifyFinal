// ============================================================
// src/config/firebase.js
// Firebase Admin SDK — loads serviceAccount.json directly
// This avoids the Windows private key parsing issue completely
// ============================================================

const admin          = require('firebase-admin');
const serviceAccount = require('../../serviceAccount.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db        = admin.firestore();
const auth      = admin.auth();
const messaging = admin.messaging();

module.exports = { admin, db, auth, messaging };
