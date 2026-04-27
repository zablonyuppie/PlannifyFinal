// ============================================================
// src/screens/Shared/ProfileScreen.js
// ============================================================

import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth }       from '../../context/AuthContext';
import CustomButton      from '../../components/CustomButton';

export default function ProfileScreen() {
  const { user, userProfile, logout } = useAuth();
  const [loggingOut, setLoggingOut]   = useState(false);

  const handleLogout = async () => {
  if (window.confirm('Are you sure you want to sign out?')) {
    try {
      setLoggingOut(true);
      await logout();
      // Force page reload to clear all state
      if (Platform.OS === 'web') {
        window.location.href = window.location.origin;
      }
    } catch (err) {
      console.error('Logout error:', err);
      setLoggingOut(false);
    }
  }
};

  const initials     = userProfile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? '??';
  const isOrganizer  = userProfile?.role === 'organizer';

  const infoRows = [
    { icon: '👤', label: 'Full Name',     value: userProfile?.name },
    { icon: '📧', label: 'Email',         value: user?.email },
    { icon: '📱', label: 'Phone',         value: userProfile?.phone || 'Not set' },
    { icon: '🏷️', label: 'Account Type', value: isOrganizer ? 'Organizer' : 'Attendee' },
  ];

  const techStack = ['⚛️ React Native', '🔥 Firebase', '📱 Expo', '📱 M-Pesa', '💳 Stripe', '🅿️ PayPal'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <LinearGradient colors={isOrganizer ? [COLORS.primary, '#E55A25'] : [COLORS.secondary, '#1A2151']} style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
          <Text style={styles.name}>{userProfile?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{isOrganizer ? '🎪 Event Organizer' : '🎟️ Attendee'}</Text>
          </View>
        </LinearGradient>

        {/* Account info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>
          {infoRows.map(({ icon, label, value }) => (
            <View key={label} style={styles.infoRow}>
              <Text style={{ fontSize: 18, width: 30 }}>{icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FONTS.xs, color: COLORS.gray }}>{label}</Text>
                <Text style={{ fontSize: FONTS.md, color: COLORS.secondary, fontWeight: FONTS.medium }}>{value || '—'}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          {[
            { icon: '🎓', label: 'Institution', value: 'Laikipia University' },
            { icon: '📚', label: 'Course',      value: '' },
            { icon: '👨‍💻', label: 'Developer',   value: 'Zablon Omondi' },
            { icon: '🔢', label: 'Version',     value: '1.0.0' },
          ].map(({ icon, label, value }) => (
            <View key={label} style={styles.infoRow}>
              <Text style={{ fontSize: 18, width: 30 }}>{icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FONTS.xs, color: COLORS.gray }}>{label}</Text>
                <Text style={{ fontSize: FONTS.md, color: COLORS.secondary, fontWeight: FONTS.medium }}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Tech stack */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Built With</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm }}>
            {techStack.map(t => (
              <View key={t} style={{ backgroundColor: COLORS.offWhite, paddingHorizontal: SPACING.sm, paddingVertical: 6, borderRadius: RADIUS.round }}>
                <Text style={{ fontSize: FONTS.xs, color: COLORS.darkGray, fontWeight: FONTS.medium }}>{t}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Logout */}
        <View style={{ padding: SPACING.lg, paddingBottom: SPACING.xxl }}>
          <CustomButton title="Sign Out" onPress={handleLogout} loading={loggingOut} variant="danger" icon="🚪" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header:      { alignItems: 'center', paddingVertical: SPACING.xl, paddingHorizontal: SPACING.lg },
  avatar:      { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  initials:    { fontSize: FONTS.xxl, fontWeight: FONTS.extraBold, color: COLORS.white },
  name:        { fontSize: FONTS.xl,  fontWeight: FONTS.extraBold, color: COLORS.white },
  email:       { fontSize: FONTS.sm,  color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  roleBadge:   { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: SPACING.md, paddingVertical: 4, borderRadius: RADIUS.round, marginTop: SPACING.sm },
  roleText:    { color: COLORS.white, fontWeight: FONTS.semiBold, fontSize: FONTS.sm },
  section:     { backgroundColor: COLORS.white, margin: SPACING.md, marginBottom: 0, borderRadius: RADIUS.lg, padding: SPACING.md, ...SHADOWS.small },
  sectionTitle:{ fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: SPACING.md },
  infoRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
});
