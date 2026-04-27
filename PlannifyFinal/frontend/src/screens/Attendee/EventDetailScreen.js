import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../../constants/theme';
import CustomButton  from '../../components/CustomButton';
import LoadingScreen from '../../components/LoadingScreen';
import { getEvent }  from '../../services/eventService';
import { formatEventDate, formatEventTime, getAvailabilityColor } from '../../utils/helpers';
import { formatCurrency } from '../../services/paymentService';

export default function EventDetailScreen({ route, navigation }) {
  const { eventId }           = route.params;
  const [event,   setEvent]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getEvent(eventId);
        if (data) setEvent(data);
        else { Alert.alert('Error', 'Event not found'); navigation.goBack(); }
      } catch { Alert.alert('Error', 'Failed to load event'); navigation.goBack(); }
      finally { setLoading(false); }
    })();
  }, [eventId]);

  if (loading) return <LoadingScreen />;
  if (!event)  return null;

  const cat     = EVENT_CATEGORIES.find(c => c.id === event.category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
  const aColor  = getAvailabilityColor(event.availableTickets, event.totalTickets);
  const soldOut = event.availableTickets === 0;
  const pct     = event.totalTickets ? Math.round(((event.totalTickets - event.availableTickets) / event.totalTickets) * 100) : 0;

  return (
    <SafeAreaView style={{ flex:1, backgroundColor:COLORS.background }} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero with real image */}
        <View style={styles.hero}>
          {event.imageUrl
            ? <Image source={{ uri:event.imageUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
            : <LinearGradient colors={[cat.color, COLORS.secondary]} style={StyleSheet.absoluteFillObject} />
          }
          <LinearGradient colors={['rgba(0,0,0,0.1)','rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFillObject} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ color:COLORS.white, fontSize:FONTS.md, fontWeight:FONTS.bold }}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.heroContent}>
            <View style={[styles.catBadge, { backgroundColor:cat.color }]}>
              <Text style={{ color:COLORS.white, fontSize:FONTS.xs, fontWeight:FONTS.bold }}>{cat.icon} {cat.label}</Text>
            </View>
            <Text style={styles.heroTitle}>{event.title}</Text>
          </View>
          {soldOut && (
            <View style={styles.soldOverlay}>
              <Text style={styles.soldText}>SOLD OUT</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {/* Info grid */}
          <View style={styles.infoGrid}>
            {[
              { icon:'📅', label:'Date',      val:formatEventDate(event.date) },
              { icon:'🕐', label:'Time',      val:formatEventTime(event.time) },
              { icon:'📍', label:'Venue',     val:event.venue },
              { icon:'👤', label:'Organizer', val:event.organizerName },
            ].map(({ icon, label, val }) => (
              <View key={label} style={styles.infoCard}>
                <Text style={{ fontSize:22, marginBottom:4 }}>{icon}</Text>
                <Text style={{ fontSize:FONTS.xs, color:COLORS.gray, marginBottom:2 }}>{label}</Text>
                <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.semiBold, color:COLORS.secondary }}>{val}</Text>
              </View>
            ))}
          </View>

          {/* Map location button */}
          {event.locationCoordinates && (
            <TouchableOpacity
              onPress={() => navigation.navigate('EventMap')}
              style={styles.mapBtn}
            >
              <Text style={{ fontSize:20, marginRight:SPACING.sm }}>🗺️</Text>
              <View style={{ flex:1 }}>
                <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.bold, color:COLORS.secondary }}>View on Map</Text>
                <Text style={{ fontSize:FONTS.xs, color:COLORS.gray }}>Get directions to {event.venue}</Text>
              </View>
              <Text style={{ color:COLORS.primary, fontSize:18 }}>›</Text>
            </TouchableOpacity>
          )}

          {/* Availability bar */}
          <View style={styles.section}>
            <View style={{ flexDirection:'row', justifyContent:'space-between', marginBottom:SPACING.sm }}>
              <Text style={styles.sectionTitle}>Ticket Availability</Text>
              <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.semiBold, color:aColor }}>{soldOut ? 'Sold Out' : `${event.availableTickets} of ${event.totalTickets} left`}</Text>
            </View>
            <View style={{ height:8, backgroundColor:COLORS.lightGray, borderRadius:4, overflow:'hidden' }}>
              <View style={{ width:`${pct}%`, height:'100%', backgroundColor:aColor, borderRadius:4 }} />
            </View>
            <Text style={{ fontSize:FONTS.xs, color:COLORS.gray, marginTop:4, textAlign:'right' }}>{pct}% sold</Text>
          </View>

          <Text style={styles.sectionTitle}>About This Event</Text>
          <Text style={{ fontSize:FONTS.md, color:COLORS.darkGray, lineHeight:24, marginBottom:SPACING.lg }}>{event.description}</Text>

          <View style={[styles.section, { flexDirection:'row', alignItems:'center' }]}>
            <Text style={{ fontSize:32, marginRight:SPACING.md }}>🎪</Text>
            <View>
              <Text style={{ fontSize:FONTS.xs, color:COLORS.gray }}>Organized by</Text>
              <Text style={{ fontSize:FONTS.md, fontWeight:FONTS.bold, color:COLORS.secondary }}>{event.organizerName}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={styles.cta}>
        <View>
          <Text style={{ fontSize:FONTS.xs, color:COLORS.gray }}>Ticket Price</Text>
          <Text style={{ fontSize:FONTS.xl, fontWeight:FONTS.extraBold, color:COLORS.primary }}>{formatCurrency(event.ticketPrice)}</Text>
        </View>
        <CustomButton title={soldOut ? 'Sold Out' : 'Book Now 🎟️'} onPress={() => navigation.navigate('Booking', { event })} disabled={soldOut} fullWidth={false} style={{ paddingHorizontal:SPACING.xl, minWidth:160 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero:        { height:320, position:'relative' },
  backBtn:     { position:'absolute', top:52, left:SPACING.lg, zIndex:10, backgroundColor:'rgba(0,0,0,0.3)', paddingHorizontal:SPACING.md, paddingVertical:6, borderRadius:20 },
  heroContent: { position:'absolute', bottom:SPACING.lg, left:SPACING.lg, right:SPACING.lg },
  catBadge:    { alignSelf:'flex-start', paddingHorizontal:SPACING.md, paddingVertical:4, borderRadius:RADIUS.round, marginBottom:SPACING.sm },
  heroTitle:   { fontSize:FONTS.xxl, fontWeight:FONTS.extraBold, color:COLORS.white, lineHeight:32 },
  soldOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor:'rgba(0,0,0,0.6)', alignItems:'center', justifyContent:'center' },
  soldText:    { color:COLORS.white, fontSize:FONTS.xxl, fontWeight:FONTS.extraBold, letterSpacing:4 },
  body:        { padding:SPACING.lg },
  infoGrid:    { flexDirection:'row', flexWrap:'wrap', gap:SPACING.sm, marginBottom:SPACING.lg },
  infoCard:    { width:'47%', backgroundColor:COLORS.white, borderRadius:RADIUS.md, padding:SPACING.md, ...SHADOWS.small },
  mapBtn:      { flexDirection:'row', alignItems:'center', backgroundColor:COLORS.white, borderRadius:RADIUS.md, padding:SPACING.md, marginBottom:SPACING.lg, ...SHADOWS.small, borderLeftWidth:3, borderLeftColor:COLORS.info },
  section:     { backgroundColor:COLORS.white, borderRadius:RADIUS.md, padding:SPACING.md, marginBottom:SPACING.lg, ...SHADOWS.small },
  sectionTitle:{ fontSize:FONTS.lg, fontWeight:FONTS.bold, color:COLORS.secondary, marginBottom:SPACING.sm },
  cta:         { flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor:COLORS.white, paddingHorizontal:SPACING.lg, paddingVertical:SPACING.md, borderTopWidth:1, borderTopColor:COLORS.lightGray },
});
