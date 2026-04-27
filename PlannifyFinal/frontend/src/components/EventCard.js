// ============================================================
// src/components/EventCard.js
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../constants/theme';
import { formatEventDate, formatEventTime, getAvailabilityColor } from '../utils/helpers';
import { formatCurrency } from '../services/paymentService';

const EventCard = ({ event, onPress, style }) => {
  const cat      = EVENT_CATEGORIES.find(c => c.id === event.category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
  const aColor   = getAvailabilityColor(event.availableTickets, event.totalTickets);
  const soldOut  = event.availableTickets === 0;

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.9}>
      <LinearGradient colors={[cat.color, COLORS.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <Text style={styles.emoji}>{cat.icon}</Text>
        <View style={[styles.catBadge, { backgroundColor: cat.color }]}>
          <Text style={styles.catText}>{cat.label}</Text>
        </View>
        {soldOut && <View style={styles.soldOverlay}><Text style={styles.soldText}>SOLD OUT</Text></View>}
      </LinearGradient>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
        <Row icon="📅" text={formatEventDate(event.date)} />
        <Row icon="🕐" text={formatEventTime(event.time)} />
        <Row icon="📍" text={event.venue} />
        <View style={styles.footer}>
          <Text style={styles.price}>{formatCurrency(event.ticketPrice)}</Text>
          <View style={styles.avail}>
            <View style={[styles.dot, { backgroundColor: aColor }]} />
            <Text style={[styles.availTxt, { color: aColor }]}>{soldOut ? 'Sold Out' : `${event.availableTickets} left`}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const Row = ({ icon, text }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
    <Text style={{ fontSize: 13, marginRight: 6 }}>{icon}</Text>
    <Text style={{ fontSize: FONTS.sm, color: COLORS.darkGray, flex: 1 }} numberOfLines={1}>{text}</Text>
  </View>
);

export default EventCard;

const styles = StyleSheet.create({
  card:        { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, marginBottom: SPACING.md, overflow: 'hidden', ...SHADOWS.medium },
  banner:      { height: 140, alignItems: 'center', justifyContent: 'center' },
  emoji:       { fontSize: 44 },
  catBadge:    { position: 'absolute', top: SPACING.sm, left: SPACING.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.round },
  catText:     { color: COLORS.white, fontSize: FONTS.xs, fontWeight: FONTS.bold },
  soldOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  soldText:    { color: COLORS.white, fontSize: FONTS.xl, fontWeight: FONTS.extraBold, letterSpacing: 3 },
  body:        { padding: SPACING.md },
  title:       { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: SPACING.sm },
  footer:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.lightGray },
  price:       { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.primary },
  avail:       { flexDirection: 'row', alignItems: 'center' },
  dot:         { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  availTxt:    { fontSize: FONTS.sm, fontWeight: FONTS.semiBold },
});
