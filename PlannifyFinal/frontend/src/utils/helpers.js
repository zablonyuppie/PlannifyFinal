// ============================================================
// src/utils/helpers.js
// ============================================================

import { format, isPast, isToday, isTomorrow } from 'date-fns';

const toDate = (d) => d?.toDate ? d.toDate() : new Date(d);

export const formatEventDate = (d) => { try { return format(toDate(d), 'EEEE, d MMMM yyyy'); } catch { return 'Date TBA'; } };
export const formatEventTime = (t) => {
  if (!t) return 'Time TBA';
  const [h, m] = t.split(':').map(Number);
  const d = new Date(); d.setHours(h, m);
  try { return format(d, 'h:mm a'); } catch { return t; }
};
export const getEventStatus = (d) => {
  if (!d) return { label: 'TBA', color: '#9BA3BF' };
  const date = toDate(d);
  if (isPast(date))     return { label: 'Past',     color: '#FF4D4D' };
  if (isToday(date))    return { label: 'Today!',   color: '#FF6B35' };
  if (isTomorrow(date)) return { label: 'Tomorrow', color: '#FFB020' };
  return { label: 'Upcoming', color: '#00C896' };
};
export const validateEmail   = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const validatePhone   = (p) => /^(?:254|\+254|0)?([71]\d{8})$/.test(p.replace(/\s/g, ''));
export const formatPhoneForMpesa = (p) => { const c = p.replace(/\s/g, ''); if (c.startsWith('0')) return '254' + c.slice(1); if (c.startsWith('+')) return c.slice(1); return c; };
export const getAvailabilityColor = (a, t) => { if (!t) return '#9BA3BF'; const r = a / t; if (r > 0.5) return '#00C896'; if (r > 0.2) return '#FFB020'; if (r > 0) return '#FF4D4D'; return '#9BA3BF'; };
export const truncate = (s, n = 80) => !s ? '' : s.length <= n ? s : s.slice(0, n).trim() + '...';
