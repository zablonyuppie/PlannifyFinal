// ============================================================
// src/screens/Attendee/BookingScreen.js
// ============================================================

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import InputField   from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { bookTicket } from '../../services/ticketService';
import { initiateMpesaPayment, initiateStripePayment, initiatePayPalPayment, formatCurrency } from '../../services/paymentService';
import { validatePhone, formatPhoneForMpesa } from '../../utils/helpers';

const METHODS = [
  { id: 'mpesa',  label: 'M-Pesa',  icon: '📱', desc: 'Safaricom M-Pesa STK Push' },
  { id: 'stripe', label: 'Card',    icon: '💳', desc: 'Credit or debit card (Stripe)' },
  { id: 'paypal', label: 'PayPal',  icon: '🅿️', desc: 'Pay with your PayPal account' },
];

export default function BookingScreen({ route, navigation }) {
  const { event }       = route.params;
  const { user, userProfile } = useAuth();
  const [qty,    setQty]    = useState(1);
  const [method, setMethod] = useState('mpesa');
  const [phone,  setPhone]  = useState(userProfile?.phone || '');
  const [card,   setCard]   = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv,    setCvv]    = useState('');
  const [loading,setLoading]= useState(false);

  const total   = (event.ticketPrice || 0) * qty;
  const maxQty  = Math.min(event.availableTickets, 10);

  const handleBook = async () => {
    if (method === 'mpesa' && !validatePhone(phone)) {
      return Alert.alert('Invalid Phone', 'Enter a valid Kenyan phone number e.g. 0712345678');
    }
    if (method === 'stripe' && (!card || !expiry || !cvv)) {
      return Alert.alert('Card Details', 'Please fill in all card fields.');
    }

    setLoading(true);
    try {
      let payResult;
      if (method === 'mpesa')  payResult = await initiateMpesaPayment(formatPhoneForMpesa(phone), total);
      if (method === 'stripe') payResult = await initiateStripePayment(total);
      if (method === 'paypal') payResult = await initiatePayPalPayment(total);

      if (!payResult.success) {
        return Alert.alert('Payment Failed', payResult.message || 'Payment failed. Try again.');
      }

      const ticketId = await bookTicket({
        eventId: event.id, eventTitle: event.title,
        eventDate: event.date, eventVenue: event.venue,
        userId: user.uid, userName: userProfile?.name || user.displayName,
        userEmail: user.email, userPhone: phone,
        quantity: qty, totalAmount: total,
        ticketPrice: event.ticketPrice, paymentMethod: method,
        transactionId: payResult.transactionId,
      });

      navigation.replace('BookingConfirmation', {
        ticketId, eventTitle: event.title,
        quantity: qty, totalAmount: total,
        paymentMethod: method, transactionId: payResult.transactionId,
      });
    } catch (err) {
      Alert.alert('Booking Failed', err.message || 'An error occurred. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: SPACING.xxl }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: SPACING.md }}>
            <Text style={{ color: COLORS.primary, fontSize: FONTS.md }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 30, fontWeight: '800', color: COLORS.secondary }}>Book Tickets</Text>
          <Text style={{ fontSize: FONTS.md, color: COLORS.gray, marginBottom: SPACING.lg }}>{event.title}</Text>

          {/* Quantity */}
          <View style={styles.section}>
            <Text style={styles.sTitle}>Number of Tickets</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} style={styles.qBtn}>
                <Text style={styles.qBtnTxt}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qVal}>{qty}</Text>
              <TouchableOpacity onPress={() => setQty(q => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} style={styles.qBtn}>
                <Text style={styles.qBtnTxt}>+</Text>
              </TouchableOpacity>
              <Text style={{ fontSize: FONTS.xs, color: COLORS.gray, marginLeft: SPACING.sm }}>Max {maxQty}</Text>
            </View>
          </View>

          {/* Payment method */}
          <View style={styles.section}>
            <Text style={styles.sTitle}>Payment Method</Text>
            {METHODS.map(m => (
              <TouchableOpacity key={m.id} onPress={() => setMethod(m.id)} activeOpacity={0.8}
                style={[styles.methodOpt, method === m.id && styles.methodSelected]}>
                <Text style={{ fontSize: 26, marginRight: SPACING.md }}>{m.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary }}>{m.label}</Text>
                  <Text style={{ fontSize: FONTS.xs, color: COLORS.gray }}>{m.desc}</Text>
                </View>
                {method === m.id && <Text style={{ fontSize: 18, color: COLORS.primary, fontWeight: FONTS.extraBold }}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>

          {/* M-Pesa phone */}
          {method === 'mpesa' && (
            <View style={styles.section}>
              <Text style={styles.sTitle}>M-Pesa Phone Number</Text>
              <InputField value={phone} onChangeText={setPhone} placeholder="e.g. 0712345678" keyboardType="phone-pad" icon="📱" />
              <Text style={{ fontSize: FONTS.xs, color: COLORS.gray, marginTop: -SPACING.sm }}>You will receive a PIN prompt on this number.</Text>
            </View>
          )}

          {/* Stripe card */}
          {method === 'stripe' && (
            <View style={styles.section}>
              <Text style={styles.sTitle}>Card Details</Text>
              <InputField label="Card Number" value={card} onChangeText={setCard} placeholder="1234 5678 9012 3456" keyboardType="numeric" icon="💳" />
              <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                <InputField label="Expiry" value={expiry} onChangeText={setExpiry} placeholder="MM/YY" keyboardType="numeric" style={{ flex: 1 }} />
                <InputField label="CVV" value={cvv} onChangeText={setCvv} placeholder="123" keyboardType="numeric" secureText style={{ flex: 1 }} />
              </View>
            </View>
          )}

          {/* Summary */}
          <View style={styles.section}>
            <Text style={styles.sTitle}>Order Summary</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm }}>
              <Text style={{ fontSize: FONTS.md, color: COLORS.darkGray }}>Ticket Price</Text>
              <Text style={{ fontSize: FONTS.md, fontWeight: FONTS.semiBold }}>{formatCurrency(event.ticketPrice)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm }}>
              <Text style={{ fontSize: FONTS.md, color: COLORS.darkGray }}>Quantity</Text>
              <Text style={{ fontSize: FONTS.md, fontWeight: FONTS.semiBold }}>× {qty}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: COLORS.lightGray, marginVertical: SPACING.sm }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: FONTS.lg, fontWeight: FONTS.extraBold }}>Total</Text>
              <Text style={{ fontSize: FONTS.lg, fontWeight: FONTS.extraBold, color: COLORS.primary }}>{formatCurrency(total)}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Pay button */}
        <View style={{ padding: SPACING.lg, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.lightGray }}>
          <CustomButton title={`Pay ${formatCurrency(total)}`} onPress={handleBook} loading={loading} icon="🔒" />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  section:       { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, ...SHADOWS.small },
  sTitle:        { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: SPACING.md },
  qBtn:          { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  qBtnTxt:       { color: COLORS.white, fontSize: 22, fontWeight: FONTS.bold },
  qVal:          { fontSize: FONTS.xxl, fontWeight: FONTS.bold, color: COLORS.secondary, marginHorizontal: SPACING.lg },
  methodOpt:     { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.lightGray, marginBottom: SPACING.sm, backgroundColor: COLORS.offWhite },
  methodSelected:{ borderColor: COLORS.primary, backgroundColor: COLORS.primary + '08' },
});
