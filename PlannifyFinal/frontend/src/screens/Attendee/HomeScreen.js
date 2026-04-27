// ============================================================
// src/screens/Attendee/HomeScreen.js
// Fixed: 10s timeout so it never loads forever
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, ScrollView,
  TouchableOpacity, RefreshControl, SafeAreaView,
  StatusBar, StyleSheet,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, EVENT_CATEGORIES } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import EventCard     from '../../components/EventCard';
import EmptyState    from '../../components/EmptyState';
import LoadingScreen from '../../components/LoadingScreen';
import { subscribeToEvents } from '../../services/eventService';

export default function HomeScreen({ navigation }) {
  const { userProfile }       = useAuth();
  const [all,        setAll]        = useState([]);
  const [filtered,   setFiltered]   = useState([]);
  const [search,     setSearch]     = useState('');
  const [cat,        setCat]        = useState('all');
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // 10-second safety timeout — stops spinner even if Firestore hangs
    const timeout = setTimeout(() => {
      setLoading(false);
      setRefreshing(false);
    }, 10000);

    const unsub = subscribeToEvents(events => {
      clearTimeout(timeout);
      setAll(events);
      setLoading(false);
      setRefreshing(false);
    });

    return () => {
      clearTimeout(timeout);
      unsub();
    };
  }, []);

  useEffect(() => {
    let res = [...all];
    if (cat !== 'all') res = res.filter(e => e.category === cat);
    if (search.trim()) {
      const t = search.toLowerCase();
      res = res.filter(e =>
        e.title?.toLowerCase().includes(t) ||
        e.venue?.toLowerCase().includes(t) ||
        e.description?.toLowerCase().includes(t)
      );
    }
    setFiltered(res);
  }, [all, search, cat]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // subscribeToEvents will fire and update state
  }, []);

  if (loading) return <LoadingScreen message="Discovering events..." />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {userProfile?.name?.split(' ')[0] || 'there'} 👋
          </Text>
          <Text style={styles.sub}>What are you attending next?</Text>
        </View>
        <TouchableOpacity
          style={styles.mapBtn}
          onPress={() => navigation.navigate('EventMap')}
        >
          <Text style={{ fontSize: 20 }}>🗺️</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={{ fontSize: 16, marginRight: SPACING.sm }}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search events, venues..."
          placeholderTextColor={COLORS.gray}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: COLORS.gray, fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 44 }}
        contentContainerStyle={{
          paddingHorizontal: SPACING.lg,
          paddingBottom: SPACING.sm,
          flexDirection: 'row',
          gap: SPACING.sm,
        }}
      >
        <Chip label="All 🌟" selected={cat === 'all'} onPress={() => setCat('all')} />
        {EVENT_CATEGORIES.map(c => (
          <Chip
            key={c.id}
            label={`${c.icon} ${c.label}`}
            selected={cat === c.id}
            color={c.color}
            onPress={() => setCat(c.id)}
          />
        ))}
      </ScrollView>

      <Text style={styles.count}>
        {filtered.length} event{filtered.length !== 1 ? 's' : ''} found
      </Text>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji={search || cat !== 'all' ? '🔍' : '🎉'}
            title={search || cat !== 'all' ? 'No events found' : 'No events yet'}
            message={
              search || cat !== 'all'
                ? 'Try adjusting your search or filters'
                : 'No upcoming events right now. Check back soon!'
            }
          />
        }
      />
    </SafeAreaView>
  );
}

const Chip = ({ label, selected, color, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={{
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.xs,
      borderRadius: RADIUS.round,
      backgroundColor: selected ? (color || COLORS.primary) : COLORS.white,
      borderWidth: 1,
      borderColor: selected ? (color || COLORS.primary) : COLORS.lightGray,
    }}
  >
    <Text style={{
      fontSize: FONTS.sm,
      color: selected ? COLORS.white : COLORS.darkGray,
      fontWeight: selected ? FONTS.bold : FONTS.medium,
    }}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  greeting:    { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.secondary },
  sub:         { fontSize: FONTS.sm, color: COLORS.gray, marginTop: 2 },
  mapBtn:      { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  searchBox:   { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 48 },
  searchInput: { flex: 1, fontSize: FONTS.md, color: COLORS.secondary },
  count:       { fontSize: FONTS.sm, color: COLORS.gray, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm, marginTop: SPACING.xs },
});