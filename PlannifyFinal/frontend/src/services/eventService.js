// ============================================================
// src/services/eventService.js
// Fast loading with fallback queries for missing indexes
// ============================================================

import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDoc, getDocs, query, where,
  orderBy, serverTimestamp, onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

const eventsCol = () => collection(db, 'events');

export const createEvent = async (eventData) => {
  const ref = await addDoc(eventsCol(), {
    ...eventData,
    createdAt:        serverTimestamp(),
    status:           'active',
    availableTickets: eventData.totalTickets,
    ticketsSold:      0,
    totalRevenue:     0,
  });
  return ref.id;
};

export const updateEvent = async (id, updates) => {
  const clean = Object.fromEntries(
    Object.entries(updates).filter(([_, v]) => v !== undefined)
  );
  await updateDoc(doc(db, 'events', id), {
    ...clean,
    updatedAt: serverTimestamp(),
  });
};

export const deleteEvent = async (id) => {
  await deleteDoc(doc(db, 'events', id));
};

export const getEvent = async (id) => {
  const snap = await getDoc(doc(db, 'events', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getAllEvents = async () => {
  try {
    const q    = query(eventsCol(), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback without orderBy
    const snap = await getDocs(query(eventsCol(), where('status', '==', 'active')));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};

export const getOrganizerEvents = async (organizerId) => {
  try {
    const q    = query(eventsCol(), where('organizerId', '==', organizerId), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback without orderBy
    const snap = await getDocs(query(eventsCol(), where('organizerId', '==', organizerId)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};

export const subscribeToEvents = (callback) => {
  // Try ordered query first
  const qOrdered = query(
    eventsCol(),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc')
  );

  const unsubscribe = onSnapshot(
    qOrdered,
    // Success handler
    (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    },
    // Error handler — fall back to simple query without orderBy
    (error) => {
      console.warn('Ordered query failed, using simple fallback:', error.message);
      const qSimple = query(eventsCol(), where('status', '==', 'active'));
      onSnapshot(
        qSimple,
        (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
        (err) => {
          console.error('Simple query also failed:', err.message);
          callback([]); // Stop loading spinner
        }
      );
    }
  );

  return unsubscribe;
};