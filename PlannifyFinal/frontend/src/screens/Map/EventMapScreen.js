// ============================================================
// src/screens/Map/EventMapScreen.js
// Web-safe map — uses Google Maps iframe (no native imports)
// react-native-maps is NOT imported at top level to avoid
// web bundling crash.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Platform, ScrollView, TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../../constants/theme';
import { getAllEvents } from '../../services/eventService';
import { formatEventDate, formatEventTime } from '../../utils/helpers';
import { formatCurrency } from '../../services/paymentService';

// ---- Web Google Maps iframe ----
const WebMap = ({ venue, search }) => {
  const query  = encodeURIComponent((search || venue || 'Nairobi Kenya') + ', Kenya');
  const mapUrl = `https://maps.google.com/maps?q=${query}&output=embed&z=14`;

  if (Platform.OS !== 'web') return null;

  return (
    <View style={styles.mapContainer}>
      <iframe
        src={mapUrl}
        style={{ width: '100%', height: '100%', border: 'none' }}
        allowFullScreen
        loading="lazy"
        title="Event Location"
      />
    </View>
  );
};

// ---- Mobile placeholder (react-native-maps loaded lazily) ----
const MobileMap = ({ venue }) => {
  const [MapComponent, setMapComponent] = useState(null);

  useEffect(() => {
    // Lazy-load react-native-maps only on mobile at runtime
    // This prevents the web bundler from touching it
    try {
      const Maps = require('react-native-maps');
      setMapComponent({ MapView: Maps.default, Marker: Maps.Marker });
    } catch {
      // Package not available — show fallback
    }
  }, []);

  if (!MapComponent) {
    return (
      <View style={[styles.mapContainer, styles.mapFallback]}>
        <Text style={{ fontSize: 40, marginBottom: SPACING.sm }}>📍</Text>
        <Text style={{ color: COLORS.secondary, fontWeight: FONTS.bold, textAlign: 'center' }}>{venue}</Text>
        <Text style={{ color: COLORS.gray, fontSize: FONTS.sm, marginTop: 4, textAlign: 'center' }}>
          Open in Google Maps for directions
        </Text>
      </View>
    );
  }

  const { MapView, Marker } = MapComponent;
  return (
    <MapView
      style={styles.mapContainer}
      initialRegion={{ latitude: -1.2921, longitude: 36.8219, latitudeDelta: 0.0922, longitudeDelta: 0.0421 }}
      showsUserLocation
    >
      <Marker
        coordinate={{ latitude: -1.2921, longitude: 36.8219 }}
        title={venue}
        pinColor={COLORS.primary}
      />
    </MapView>
  );
};

export default function EventMapScreen({ navigation }) {
  const [events,        setEvents]        = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search,        setSearch]        = useState('');
  const [mapSearch,     setMapSearch]     = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await getAllEvents();
      setEvents(data);
      if (data.length > 0) {
        setSelectedEvent(data[0]);
        setMapSearch(data[0].venue || '');
      }
    } catch (e) {
      console.error('Map load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = events.filter(e => {
    if (!search) return true;
    return (
      e.title?.toLowerCase().includes(search.toLowerCase()) ||
      e.venue?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setMapSearch(event.venue || '');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12, color: COLORS.gray }}>Loading event map...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: COLORS.primary, fontSize: FONTS.md }}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Event Map</Text>
        <Text style={{ color: COLORS.gray, fontSize: FONTS.sm }}>{filtered.length} events</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Text style={{ fontSize: 16, marginRight: SPACING.sm }}>🔍</Text>
        <TextInput
          style={{ flex: 1, fontSize: FONTS.md, color: COLORS.secondary }}
          value={search}
          onChangeText={setSearch}
          placeholder="Search events or venues..."
          placeholderTextColor={COLORS.gray}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: COLORS.gray }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Map — Google Maps iframe on web, fallback on mobile */}
      {Platform.OS === 'web'
        ? <WebMap venue={selectedEvent?.venue} search={mapSearch} />
        : <MobileMap venue={selectedEvent?.venue || ''} />
      }

      {/* Selected event info card */}
      {selectedEvent && (
        <View style={styles.selectedCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.selectedTitle} numberOfLines={1}>{selectedEvent.title}</Text>
            <Text style={styles.selectedVenue} numberOfLines={1}>📍 {selectedEvent.venue}</Text>
            <Text style={styles.selectedDate}>📅 {formatEventDate(selectedEvent.date)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 8 }}>
            <Text style={styles.selectedPrice}>{formatCurrency(selectedEvent.ticketPrice)}</Text>
            <TouchableOpacity
              style={styles.viewBtn}
              onPress={() => navigation.navigate('EventDetail', { eventId: selectedEvent.id })}
            >
              <Text style={styles.viewBtnText}>Book →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Horizontal event chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipList}
        contentContainerStyle={{ padding: SPACING.md, gap: SPACING.sm, flexDirection: 'row' }}
      >
        {filtered.map(event => {
          const cat      = EVENT_CATEGORIES.find(c => c.id === event.category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
          const selected = selectedEvent?.id === event.id;
          return (
            <TouchableOpacity
              key={event.id}
              onPress={() => handleSelectEvent(event)}
              style={[
                styles.chip,
                selected && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
              ]}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 16 }}>{cat.icon}</Text>
              <View style={{ marginLeft: 6, maxWidth: 140 }}>
                <Text
                  style={[styles.chipTitle, selected && { color: COLORS.white }]}
                  numberOfLines={1}
                >
                  {event.title}
                </Text>
                <Text
                  style={[styles.chipVenue, selected && { color: 'rgba(255,255,255,0.75)' }]}
                  numberOfLines={1}
                >
                  {event.venue}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {filtered.length === 0 && (
          <View style={{ padding: SPACING.md }}>
            <Text style={{ color: COLORS.gray }}>No events found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  headerTitle:      { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.secondary },
  searchRow:        { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 44, ...SHADOWS.small },
  mapContainer:     { flex: 1, marginHorizontal: SPACING.lg, borderRadius: RADIUS.lg, overflow: 'hidden', minHeight: 260 },
  mapFallback:      { alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.offWhite, borderWidth: 1, borderColor: COLORS.lightGray },
  selectedCard:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginTop: SPACING.sm, borderRadius: RADIUS.md, padding: SPACING.md, ...SHADOWS.medium },
  selectedTitle:    { fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary },
  selectedVenue:    { fontSize: FONTS.xs, color: COLORS.gray, marginTop: 2 },
  selectedDate:     { fontSize: FONTS.xs, color: COLORS.gray, marginTop: 2 },
  selectedPrice:    { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.primary },
  viewBtn:          { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.round },
  viewBtnText:      { color: COLORS.white, fontSize: FONTS.xs, fontWeight: FONTS.bold },
  chipList:         { maxHeight: 100 },
  chip:             { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.lightGray, padding: SPACING.sm, ...SHADOWS.small },
  chipTitle:        { fontSize: FONTS.xs, fontWeight: FONTS.bold, color: COLORS.secondary },
  chipVenue:        { fontSize: 10, color: COLORS.gray },
});
