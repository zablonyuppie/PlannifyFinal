// ============================================================
// src/services/firebase.js
// Firebase init — web + mobile compatible
// Supports: Email/Password, Google, Phone Number
// ============================================================

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
const firebaseConfig = {
  apiKey: "AIzaSyDsHS5tt-F2PzILKGiOWQvWtQhMvOK5xE0",
  authDomain: "plannifyevents-bb3b2.firebaseapp.com",
  projectId: "plannifyevents-bb3b2",
  storageBucket: "plannifyevents-bb3b2.firebasestorage.app",
  messagingSenderId: "657770235304",
  appId: "1:657770235304:web:3464a1d0ae297ed2ce499d"
};
// Initialize only once
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Auth
export const auth = getAuth(app);

// Firestore database
export const db = getFirestore(app);

export default app;
