// ============================================================
// src/screens/Attendee/MyTicketsScreen.js
// Shows beautiful ticket cards with download option
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, RefreshControl,
  Alert, TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useAuth }   from '../../context/AuthContext';
import TicketCard    from '../../components/TicketCard';
import EmptyState    from '../../components/EmptyState';
import LoadingScreen from '../../components/LoadingScreen';
import { getUserTickets, cancelTicket } from '../../services/ticketService';

const TABS = [
  { id: 'all',       label: 'All' },
  { id: 'confirmed', label: '✅ Confirmed' },
  { id: 'used',      label: '☑️ Used' },
  { id: 'cancelled', label: '❌ Cancelled' },
];

export default function MyTicketsScreen() {
  const { user }               = useAuth();
  const [tickets,    setTickets]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab,        setTab]        = useState('all');
  const [selected,   setSelected]   = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getUserTickets(user.uid);
      data.sort((a, b) => (b.bookedAt?.seconds || 0) - (a.bookedAt?.seconds || 0));
      setTickets(data);
    } catch (e) { console.error('Load tickets error:', e); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user.uid]);

  useEffect(() => { load(); }, [load]);

  const filtered = tab === 'all' ? tickets : tickets.filter(t => t.status === tab);

  const handleCancel = (ticket) => {
    const doCancel = () => {
      cancelTicket(ticket.id, ticket.eventId, ticket.quantity)
        .then(() => { load(); Alert.alert('Cancelled', 'Your booking has been cancelled.'); })
        .catch(() => Alert.alert('Error', 'Could not cancel. Please try again.'));
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Cancel booking for "${ticket.eventTitle}"? This cannot be undone.`)) doCancel();
    } else {
      Alert.alert('Cancel Booking', `Cancel your booking for "${ticket.eventTitle}"?`, [
        { text: 'Keep',   style: 'cancel' },
        { text: 'Cancel', style: 'destructive', onPress: doCancel },
      ]);
    }
  };

  if (loading) return <LoadingScreen message="Loading your tickets..." />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Tickets 🎟️</Text>
        <Text style={styles.subtitle}>{tickets.length} total booking{tickets.length !== 1 ? 's' : ''}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map(t => (
          <TouchableOpacity key={t.id} onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabActive]}>
            <Text style={[styles.tabTxt, tab === t.id && styles.tabTxtActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingBottom: SPACING.xxl }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />
        }
        renderItem={({ item }) => (
          <View>
            <TicketCard
              ticket={item}
              showDownload
              onPress={item.status === 'confirmed' ? () => setSelected(selected?.id === item.id ? null : item) : undefined}
            />

            {/* Cancel button for confirmed tickets */}
            {item.status === 'confirmed' && (
              <TouchableOpacity
                onPress={() => handleCancel(item)}
                style={styles.cancelBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnTxt}>Cancel Booking</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            emoji="🎟️"
            title="No tickets yet"
            message={
              tab === 'all'
                ? "Your booked tickets will appear here. Start exploring events!"
                : `No ${tab} tickets found.`
            }
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  header:       { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title:        { fontSize: FONTS.xxl, fontWeight: FONTS.extraBold, color: COLORS.secondary },
  subtitle:     { fontSize: FONTS.sm, color: COLORS.gray, marginTop: 2 },
  tabsRow:      { flexDirection: 'row', paddingHorizontal: SPACING.lg, marginBottom: SPACING.md, gap: SPACING.sm },
  tab:          { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2, borderRadius: RADIUS.round, borderWidth: 1.5, borderColor: COLORS.lightGray, backgroundColor: COLORS.white },
  tabActive:    { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  tabTxt:       { fontSize: FONTS.sm, color: COLORS.darkGray, fontWeight: FONTS.medium },
  tabTxtActive: { color: COLORS.white, fontWeight: FONTS.bold },
  cancelBtn:    { marginTop: -SPACING.sm, marginBottom: SPACING.md, backgroundColor: COLORS.error + '12', borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', borderWidth: 1, borderColor: COLORS.error + '40' },
  cancelBtnTxt: { color: COLORS.error, fontWeight: FONTS.semiBold, fontSize: FONTS.sm },
});