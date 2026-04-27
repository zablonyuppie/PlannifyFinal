// ============================================================
// src/services/ticketService.js
// Stores full event info in ticket for rich QR card display
// ============================================================

import {
  collection, query, where, getDocs,
  doc, serverTimestamp, runTransaction,
} from 'firebase/firestore';
import { db } from './firebase';

export const bookTicket = async (bookingData) => {
  const eventRef  = doc(db, 'events', bookingData.eventId);
  const ticketRef = doc(collection(db, 'tickets'));

  await runTransaction(db, async (t) => {
    const ev = await t.get(eventRef);
    if (!ev.exists()) throw new Error('Event not found');
    const evData = ev.data();

    if (evData.availableTickets < bookingData.quantity)
      throw new Error(`Only ${evData.availableTickets} ticket(s) remaining`);

    // Update event availability
    t.update(eventRef, {
      availableTickets: evData.availableTickets - bookingData.quantity,
      ticketsSold:      (evData.ticketsSold || 0) + bookingData.quantity,
      totalRevenue:     (evData.totalRevenue || 0) + bookingData.totalAmount,
    });

    // Store ALL event and user info in the ticket
    // This makes the QR card self-contained with full info
    t.set(ticketRef, {
      // Booking identifiers
      id:            ticketRef.id,
      bookingRef:    `PLN-${Date.now().toString(36).toUpperCase()}`,

      // Event info (stored directly for offline QR display)
      eventId:        bookingData.eventId,
      eventTitle:     evData.title        || '',
      eventDate:      evData.date         || null,
      eventTime:      evData.time         || '',
      eventVenue:     evData.venue        || '',
      eventCategory:  evData.category     || 'other',
      eventImageUrl:  evData.imageUrl     || '',
      eventOrganizer: evData.organizerName || '',

      // Holder info
      userId:         bookingData.userId,
      userName:       bookingData.userName   || '',
      userEmail:      bookingData.userEmail  || '',
      userPhone:      bookingData.userPhone  || '',

      // Booking details
      quantity:       bookingData.quantity,
      ticketPrice:    bookingData.ticketPrice,
      totalAmount:    bookingData.totalAmount,
      paymentMethod:  bookingData.paymentMethod,
      transactionId:  bookingData.transactionId || '',

      // Status
      status:         'confirmed',
      paymentStatus:  'completed',

      // Timestamps
      bookedAt:       serverTimestamp(),
      updatedAt:      serverTimestamp(),
    });
  });

  return ticketRef.id;
};

export const getUserTickets = async (userId) => {
  const q    = query(collection(db, 'tickets'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getEventTickets = async (eventId) => {
  const q    = query(collection(db, 'tickets'), where('eventId', '==', eventId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const cancelTicket = async (ticketId, eventId, quantity) => {
  await runTransaction(db, async (t) => {
    const ev = await t.get(doc(db, 'events', eventId));
    if (!ev.exists()) throw new Error('Event not found');
    t.update(doc(db, 'events', eventId), {
      availableTickets: ev.data().availableTickets + quantity,
      ticketsSold:      Math.max(0, (ev.data().ticketsSold || 0) - quantity),
    });
    t.update(doc(db, 'tickets', ticketId), {
      status:      'cancelled',
      cancelledAt: serverTimestamp(),
    });
  });
};