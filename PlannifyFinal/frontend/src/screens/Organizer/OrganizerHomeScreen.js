// ============================================================
// src/screens/Organizer/OrganizerHomeScreen.js
// Fixed: Edit and Delete buttons work correctly
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, StyleSheet, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth }         from '../../context/AuthContext';
import EventCard           from '../../components/EventCard';
import EmptyState          from '../../components/EmptyState';
import LoadingScreen       from '../../components/LoadingScreen';
import { getOrganizerEvents, deleteEvent } from '../../services/eventService';
import { formatCurrency }  from '../../services/paymentService';

export default function OrganizerHomeScreen({ navigation }) {
  const { userProfile }      = useAuth();
  const [events,  setEvents]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats]     = useState({ total: 0, active: 0, sold: 0, revenue: 0 });

  const load = useCallback(async () => {
    try {
      const data = await getOrganizerEvents(userProfile.uid);
      setEvents(data);
      let sold = 0, revenue = 0, active = 0;
      data.forEach(e => {
        const s = (e.totalTickets || 0) - (e.availableTickets || 0);
        sold    += s;
        revenue += s * (e.ticketPrice || 0);
        if (e.status === 'active') active++;
      });
      setStats({ total: data.length, active, sold, revenue });
    } catch (e) { console.error('Load events error:', e); }
    finally { setLoading(false); setRefreshing(false); }
  }, [userProfile.uid]);

  useEffect(() => { load(); }, [load]);

  // Re-load when screen comes back into focus (after editing)
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => { load(); });
    return unsubscribe;
  }, [navigation, load]);

  const handleDelete = (event) => {
    const confirm = () => {
      deleteEvent(event.id)
        .then(() => {
          load();
          Alert.alert('Deleted ✅', `"${event.title}" has been deleted.`);
        })
        .catch(() => Alert.alert('Error', 'Failed to delete event. Please try again.'));
    };

    if (Platform.OS === 'web') {
      // Use window.confirm on web since Alert.alert has no cancel on web
      if (window.confirm(`Delete "${event.title}"? This cannot be undone.`)) {
        confirm();
      }
    } else {
      Alert.alert(
        'Delete Event',
        `Delete "${event.title}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: confirm },
        ]
      );
    }
  };

  const handleEdit = (event) => {
    // Navigate to CreateEvent screen passing the full event object
    navigation.navigate('CreateEvent', { event });
  };

  const handleManage = (event) => {
    navigation.navigate('ManageEvent', { eventId: event.id });
  };

  if (loading) return <LoadingScreen message="Loading your events..." />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={events}
        keyExtractor={i => i.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <>
            {/* Header */}
            <LinearGradient colors={[COLORS.secondary, '#1A2151']} style={styles.headerGrad}>
              <Text style={styles.greeting}>
                Welcome, {userProfile?.name?.split(' ')[0]}! 🎪
              </Text>
              <Text style={styles.greetSub}>Your event dashboard</Text>
            </LinearGradient>

            {/* Stats */}
            <View style={styles.statsGrid}>
              {[
                { emoji: '📅', label: 'Total',   value: stats.total,                color: COLORS.info },
                { emoji: '✅', label: 'Active',  value: stats.active,               color: COLORS.success },
                { emoji: '🎟️', label: 'Sold',   value: stats.sold,                 color: COLORS.primary },
                { emoji: '💰', label: 'Revenue', value: formatCurrency(stats.revenue), color: COLORS.warning, small: true },
              ].map(s => (
                <View key={s.label} style={[styles.statCard, { borderTopColor: s.color }]}>
                  <Text style={{ fontSize: 22, marginBottom: 4 }}>{s.emoji}</Text>
                  <Text style={[styles.statVal, s.small && { fontSize: FONTS.lg }]}>{s.value}</Text>
                  <Text style={styles.statLbl}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Section header */}
            <View style={styles.secHeader}>
              <Text style={styles.secTitle}>Your Events</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('CreateEvent', {})}
                style={styles.newBtn}
              >
                <Text style={styles.newBtnTxt}>+ New Event</Text>
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.eventWrap}>
            {/* Event card — tapping opens Manage */}
            <EventCard
              event={item}
              onPress={() => handleManage(item)}
            />

            {/* Action buttons below the card */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: COLORS.info + '60', backgroundColor: COLORS.info + '10' }]}
                onPress={() => handleManage(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.actionBtnTxt, { color: COLORS.info }]}>📊 Manage</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: COLORS.success + '60', backgroundColor: COLORS.success + '10' }]}
                onPress={() => handleEdit(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.actionBtnTxt, { color: COLORS.success }]}>✏️ Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { borderColor: COLORS.error + '60', backgroundColor: COLORS.error + '10' }]}
                onPress={() => handleDelete(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.actionBtnTxt, { color: COLORS.error }]}>🗑️ Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: SPACING.xxl }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: SPACING.lg }}>
            <EmptyState
              emoji="🎪"
              title="No events yet"
              message="Create your first event and start selling tickets!"
              action={
                <TouchableOpacity
                  onPress={() => navigation.navigate('CreateEvent', {})}
                  style={styles.newBtn}
                >
                  <Text style={styles.newBtnTxt}>+ Create Event</Text>
                </TouchableOpacity>
              }
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  headerGrad:  { padding: SPACING.lg, paddingTop: SPACING.md },
  greeting:    { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.white },
  greetSub:    { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  statsGrid:   { flexDirection: 'row', flexWrap: 'wrap', padding: SPACING.md, gap: SPACING.sm },
  statCard:    { flex: 1, minWidth: '45%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, borderTopWidth: 3, ...SHADOWS.small },
  statVal:     { fontSize: FONTS.xxl, fontWeight: FONTS.extraBold, color: COLORS.secondary },
  statLbl:     { fontSize: FONTS.xs, color: COLORS.gray, marginTop: 2 },
  secHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  secTitle:    { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary },
  newBtn:      { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2, borderRadius: 20 },
  newBtnTxt:   { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.sm },
  eventWrap:   { paddingHorizontal: SPACING.lg },
  actionRow:   { flexDirection: 'row', gap: SPACING.sm, marginTop: -SPACING.sm, marginBottom: SPACING.lg },
  actionBtn:   { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.md, borderWidth: 1.5 },
  actionBtnTxt:{ fontSize: FONTS.xs, fontWeight: FONTS.bold },
});