// ============================================================
// src/screens/Attendee/BookingConfirmationScreen.js
// ============================================================

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import { formatCurrency } from '../../services/paymentService';

export default function BookingConfirmationScreen({ route, navigation }) {
  const { ticketId, eventTitle, quantity, totalAmount, paymentMethod, transactionId } = route.params;
  const scale = useRef(new Animated.Value(0)).current;
  const fade  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
      Animated.timing(fade,  { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const rows = [
    { label: 'Ticket ID',      value: `#${ticketId?.slice(-8).toUpperCase()}` },
    { label: 'Quantity',       value: `${quantity} ticket(s)` },
    { label: 'Amount Paid',    value: formatCurrency(totalAmount), highlight: true },
    { label: 'Payment Method', value: paymentMethod?.toUpperCase() },
    { label: 'Transaction ID', value: transactionId?.slice(-12) || '—' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
          <Text style={{ fontSize: 48, color: COLORS.white, fontWeight: FONTS.extraBold }}>✓</Text>
        </Animated.View>

        <Animated.View style={{ opacity: fade, width: '100%', alignItems: 'center' }}>
          <Text style={styles.title}>Booking Confirmed!</Text>
          <Text style={styles.sub}>Your tickets for <Text style={{ color: COLORS.primary, fontWeight: FONTS.bold }}>{eventTitle}</Text> are confirmed.</Text>

          <View style={styles.card}>
            {rows.map(({ label, value, highlight }) => (
              <View key={label} style={styles.row}>
                <Text style={styles.rowLabel}>{label}</Text>
                <Text style={[styles.rowValue, highlight && { color: COLORS.success }]}>{value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.hint}>
            <Text style={{ fontSize: FONTS.sm, color: COLORS.darkGray, textAlign: 'center', lineHeight: 20 }}>
              📩 Your e-ticket with QR code is saved in "My Tickets". Present it at the venue for entry.
            </Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <CustomButton title="View My Tickets 🎟️" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'AttendeeMain' }] })} />
        <TouchableOpacity style={{ alignItems: 'center', padding: SPACING.sm }} onPress={() => navigation.reset({ index: 0, routes: [{ name: 'AttendeeMain' }] })}>
          <Text style={{ color: COLORS.gray, fontSize: FONTS.md }}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { flex: 1, padding: SPACING.lg, alignItems: 'center', justifyContent: 'center' },
  circle:    { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg, ...SHADOWS.large },
  title:     { fontSize: 30, fontWeight: '800', color: COLORS.secondary, textAlign: 'center', marginBottom: SPACING.sm },
  sub:       { fontSize: FONTS.md, color: COLORS.gray, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  card:      { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, width: '100%', ...SHADOWS.small, marginBottom: SPACING.md },
  row:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.xs + 2, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  rowLabel:  { fontSize: FONTS.sm, color: COLORS.gray },
  rowValue:  { fontSize: FONTS.sm, fontWeight: FONTS.semiBold, color: COLORS.secondary },
  hint:      { backgroundColor: COLORS.primary + '15', borderRadius: RADIUS.md, padding: SPACING.md, width: '100%' },
  actions:   { padding: SPACING.lg, gap: SPACING.sm },
});
