// ============================================================
// src/screens/Organizer/ManageEventScreen.js
// ============================================================

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState    from '../../components/EmptyState';
import { getEvent }  from '../../services/eventService';
import { getEventTickets } from '../../services/ticketService';
import { formatEventDate, formatEventTime } from '../../utils/helpers';
import { formatCurrency } from '../../services/paymentService';

export default function ManageEventScreen({ route, navigation }) {
  const { eventId }    = route.params;
  const [event,   setEvent]   = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [ev, tk] = await Promise.all([getEvent(eventId), getEventTickets(eventId)]);
      setEvent(ev); setTickets(tk);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen />;
  if (!event)  return null;

  const sold    = (event.totalTickets || 0) - (event.availableTickets || 0);
  const revenue = sold * (event.ticketPrice || 0);
  const pct     = event.totalTickets ? Math.round((sold / event.totalTickets) * 100) : 0;
  const confirmed = tickets.filter(t => t.status === 'confirmed');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={['bottom']}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}>

        <View style={styles.header}>
          <Text style={{ color: COLORS.primary, fontSize: FONTS.md }} onPress={() => navigation.goBack()}>← Back</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>{event.title}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { emoji: '🎟️', label: 'Sold',      value: sold,                  color: COLORS.primary },
            { emoji: '💺', label: 'Available',  value: event.availableTickets, color: COLORS.success },
            { emoji: '💰', label: 'Revenue',    value: formatCurrency(revenue), color: COLORS.warning, small: true },
          ].map(s => (
            <View key={s.label} style={[styles.miniStat, { borderTopColor: s.color }]}>
              <Text style={{ fontSize: 22 }}>{s.emoji}</Text>
              <Text style={[styles.miniVal, s.small && { fontSize: FONTS.md }]}>{s.value}</Text>
              <Text style={styles.miniLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Event Details</Text>
          {[
            { icon: '📅', val: formatEventDate(event.date) },
            { icon: '🕐', val: formatEventTime(event.time) },
            { icon: '📍', val: event.venue },
            { icon: '💰', val: formatCurrency(event.ticketPrice) },
          ].map(({ icon, val }) => (
            <View key={icon} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm }}>
              <Text style={{ fontSize: 16, width: 24 }}>{icon}</Text>
              <Text style={{ fontSize: FONTS.sm, color: COLORS.darkGray, flex: 1 }}>{val}</Text>
            </View>
          ))}

          {/* Progress bar */}
          <View style={{ marginTop: SPACING.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: FONTS.sm, color: COLORS.gray }}>Tickets Sold</Text>
              <Text style={{ fontSize: FONTS.sm, fontWeight: FONTS.bold, color: COLORS.primary }}>{pct}%</Text>
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: COLORS.lightGray, overflow: 'hidden' }}>
              <View style={{ width: `${pct}%`, height: '100%', borderRadius: 5, backgroundColor: COLORS.primary }} />
            </View>
            <Text style={{ fontSize: FONTS.xs, color: COLORS.gray, marginTop: 4 }}>{sold} of {event.totalTickets} tickets sold</Text>
          </View>
        </View>

        {/* Attendees */}
        <Text style={styles.attendeesTitle}>Attendee Bookings ({confirmed.length})</Text>

        {confirmed.length === 0
          ? <EmptyState emoji="🎟️" title="No bookings yet" message="Ticket sales will appear here" />
          : confirmed.map(t => (
            <View key={t.id} style={styles.ticketRow}>
              <View style={styles.avatar}><Text style={styles.avatarTxt}>{t.userName?.charAt(0)?.toUpperCase() || '?'}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: FONTS.semiBold, color: COLORS.secondary }}>{t.userName}</Text>
                <Text style={{ fontSize: FONTS.xs, color: COLORS.gray }}>{t.userEmail}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: FONTS.sm, color: COLORS.gray }}>×{t.quantity}</Text>
                <Text style={{ fontWeight: FONTS.bold, color: COLORS.primary }}>{formatCurrency(t.totalAmount)}</Text>
              </View>
            </View>
          ))
        }
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header:        { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  headerTitle:   { flex: 1, fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary },
  statsRow:      { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  miniStat:      { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', borderTopWidth: 3, ...SHADOWS.small },
  miniVal:       { fontSize: FONTS.xl, fontWeight: FONTS.extraBold, color: COLORS.secondary },
  miniLbl:       { fontSize: FONTS.xs, color: COLORS.gray },
  card:          { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, margin: SPACING.lg, marginTop: 0, padding: SPACING.md, ...SHADOWS.small },
  cardTitle:     { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: SPACING.md },
  attendeesTitle:{ fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  ticketRow:     { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, borderRadius: RADIUS.md, padding: SPACING.md, ...SHADOWS.small },
  avatar:        { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  avatarTxt:     { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.lg },
});
