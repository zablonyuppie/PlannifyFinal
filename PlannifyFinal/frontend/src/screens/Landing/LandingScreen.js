// ============================================================
// src/screens/Landing/LandingScreen.js
// Professional landing page — web safe, no native-only code
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Animated, Dimensions, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

const FEATURES = [
  { icon: '🎟️', title: 'Smart Ticketing',    desc: 'Digital QR tickets for seamless entry' },
  { icon: '🤖', title: 'AI Assistant',        desc: 'AI-powered venue & budget recommendations' },
  { icon: '📍', title: 'Event Maps',          desc: 'Find venues on interactive Google Maps' },
  { icon: '📅', title: 'Smart Calendar',      desc: 'Track all events in one beautiful calendar' },
  { icon: '💳', title: 'M-Pesa & Cards',      desc: 'Pay with M-Pesa, Stripe, or PayPal' },
  { icon: '📊', title: 'Live Analytics',      desc: 'Real-time ticket sales and attendee data' },
  { icon: '👥', title: 'Guest Management',    desc: 'Digital invitations and RSVP tracking' },
  { icon: '💰', title: 'Budget Tracker',      desc: 'Monitor expenses with AI financial advice' },
];

const STATS = [
  { number: '10K+', label: 'Events' },
  { number: '50K+', label: 'Attendees' },
  { number: '98%',  label: 'Satisfaction' },
  { number: '24/7', label: 'Support' },
];

const STEPS = [
  { num: '1', icon: '👤', title: 'Create Account',      desc: 'Sign up with email, Google, or phone number in seconds.' },
  { num: '2', icon: '🎪', title: 'Create or Browse',    desc: 'Organizers create events with AI help. Attendees browse on maps.' },
  { num: '3', icon: '🎟️', title: 'Book & Attend',      desc: 'Pay via M-Pesa, get QR tickets, and enjoy seamless check-in.' },
];

export default function LandingScreen({ navigation }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const [dotIndex, setDotIndex] = useState(0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();

    const interval = setInterval(() => setDotIndex(p => (p + 1) % 3), 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* ====== HERO ====== */}
      <LinearGradient
        colors={['#0A0E27', '#151A3A', '#1f2a5e']}
        style={styles.hero}
      >
        {/* Navbar */}
        <View style={styles.navbar}>
          <Text style={styles.navLogo}>✦ Plannify</Text>
          <View style={styles.navRight}>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.navLink}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.navCta}
            >
              <Text style={styles.navCtaText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero content */}
        <Animated.View style={[
          styles.heroContent,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}>
          {/* Badge */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>🇰🇪  Kenya's #1 Event Platform</Text>
          </View>

          {/* Big emoji icon */}
          <View style={styles.heroIconWrap}>
            <Text style={{ fontSize: 64 }}>🎟️</Text>
          </View>

          <Text style={styles.heroTitle}>
            Plan Events{'\n'}
            <Text style={{ color: COLORS.primary }}>Smarter</Text> with AI
          </Text>

          <Text style={styles.heroSub}>
            Create unforgettable events with AI planning, real maps,
            digital ticketing, and M-Pesa payments — all in one place.
          </Text>

          {/* CTA buttons */}
          <View style={styles.heroBtns}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.heroBtnPrimary}
            >
              <Text style={styles.heroBtnPrimaryText}>Start Planning Free 🚀</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.heroBtnOutline}
            >
              <Text style={styles.heroBtnOutlineText}>Sign In →</Text>
            </TouchableOpacity>
          </View>

          {/* Dots */}
          <View style={styles.dots}>
            {[0,1,2].map(i => (
              <View key={i} style={[styles.dot, i === dotIndex && styles.dotActive]} />
            ))}
          </View>
        </Animated.View>
      </LinearGradient>

      {/* ====== STATS ====== */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={styles.statsRow}
      >
        {STATS.map((s, i) => (
          <View key={i} style={styles.statItem}>
            <Text style={styles.statNum}>{s.number}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </LinearGradient>

      {/* ====== FEATURES ====== */}
      <View style={styles.section}>
        <Text style={styles.sectionBadge}>FEATURES</Text>
        <Text style={styles.sectionTitle}>Everything You Need{'\n'}to Run Events</Text>

        <View style={styles.featuresGrid}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <View style={styles.featureIconWrap}>
                <Text style={{ fontSize: 26 }}>{f.icon}</Text>
              </View>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ====== AI SECTION ====== */}
      <LinearGradient colors={['#0A0E27', '#151A3A']} style={styles.aiSection}>
        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>✨ Powered by Google Gemini AI</Text>
        </View>
        <Text style={styles.aiTitle}>Your Personal{'\n'}AI Event Manager</Text>
        <Text style={styles.aiSub}>
          Get intelligent recommendations for venues, budgets, guest lists,
          and timelines — tailored to Kenyan market conditions.
        </Text>
        {[
          '🏛️ Smart venue matching by type & budget',
          '💰 Real-time budget analysis & tips',
          '✍️ Auto-generate professional descriptions',
          '👥 Guest optimization & attendance forecast',
          '📈 Post-event analytics & suggestions',
        ].map((f, i) => (
          <View key={i} style={styles.aiFeatureRow}>
            <Text style={styles.aiFeatureText}>{f}</Text>
          </View>
        ))}
        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
          style={styles.aiCta}
        >
          <Text style={styles.aiCtaText}>Try AI Features Free →</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ====== HOW IT WORKS ====== */}
      <View style={styles.section}>
        <Text style={styles.sectionBadge}>HOW IT WORKS</Text>
        <Text style={styles.sectionTitle}>Get Started in{'\n'}3 Simple Steps</Text>
        {STEPS.map((s, i) => (
          <View key={i} style={styles.stepCard}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{s.num}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</Text>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.stepDesc}>{s.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* ====== FINAL CTA ====== */}
      <LinearGradient
        colors={[COLORS.primary, '#E55A25', '#C94820']}
        style={styles.finalCta}
      >
        <Text style={styles.finalCtaTitle}>Ready to Plan Your{'\n'}Next Event?</Text>
        <Text style={styles.finalCtaSub}>
          Join thousands of Kenyan event organizers on Plannify
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
          style={styles.finalCtaBtn}
        >
          <Text style={styles.finalCtaBtnText}>Get Started — It's Free 🎉</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.finalCtaLink}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ====== FOOTER ====== */}
      <View style={styles.footer}>
        <Text style={styles.footerLogo}>✦ Plannify Events</Text>
        <Text style={styles.footerSub}>BICT 413 · Laikipia University · Zablon Omondi</Text>
        <Text style={styles.footerSub}>© 2025 Plannify Events. All rights reserved.</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: COLORS.white },

  // Hero
  hero:              { paddingBottom: 60 },
  navbar:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingTop: 52, paddingBottom: SPACING.md },
  navLogo:           { fontSize: 22, fontWeight: '800', color: COLORS.white, letterSpacing: 1 },
  navRight:          { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  navLink:           { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.md, fontWeight: FONTS.medium },
  navCta:            { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.round },
  navCtaText:        { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.sm },
  heroContent:       { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, alignItems: isWeb ? 'flex-start' : 'center' },
  badge:             { backgroundColor: 'rgba(255,107,53,0.15)', borderWidth: 1, borderColor: 'rgba(255,107,53,0.4)', paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.round, marginBottom: SPACING.lg },
  badgeText:         { color: COLORS.primary, fontSize: FONTS.xs, fontWeight: FONTS.bold, letterSpacing: 1 },
  heroIconWrap:      { width: 100, height: 100, borderRadius: 24, backgroundColor: 'rgba(255,107,53,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg, borderWidth: 2, borderColor: 'rgba(255,107,53,0.25)' },
  heroTitle:         { fontSize: isWeb ? 48 : 34, fontWeight: '900', color: COLORS.white, lineHeight: isWeb ? 58 : 42, marginBottom: SPACING.md, textAlign: isWeb ? 'left' : 'center' },
  heroSub:           { fontSize: FONTS.md, color: 'rgba(255,255,255,0.65)', lineHeight: 24, marginBottom: SPACING.xl, maxWidth: 480, textAlign: isWeb ? 'left' : 'center' },
  heroBtns:          { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginBottom: SPACING.xl },
  heroBtnPrimary:    { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.xl, paddingVertical: 14, borderRadius: RADIUS.md },
  heroBtnPrimaryText:{ color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.md },
  heroBtnOutline:    { borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)', paddingHorizontal: SPACING.xl, paddingVertical: 14, borderRadius: RADIUS.md },
  heroBtnOutlineText:{ color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.md },
  dots:              { flexDirection: 'row', gap: 6 },
  dot:               { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive:         { width: 20, backgroundColor: COLORS.primary },

  // Stats
  statsRow:          { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: SPACING.lg },
  statItem:          { alignItems: 'center' },
  statNum:           { fontSize: isWeb ? 30 : 24, fontWeight: '900', color: COLORS.white },
  statLabel:         { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  // Section
  section:           { padding: SPACING.xl, paddingVertical: 48, backgroundColor: COLORS.white },
  sectionBadge:      { fontSize: FONTS.xs, fontWeight: '800', color: COLORS.primary, letterSpacing: 2, marginBottom: SPACING.sm },
  sectionTitle:      { fontSize: isWeb ? 34 : 26, fontWeight: '800', color: COLORS.secondary, marginBottom: SPACING.xl, lineHeight: isWeb ? 42 : 34 },

  // Features
  featuresGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  featureCard:       { width: isWeb ? '22%' : '45%', backgroundColor: COLORS.offWhite, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.lightGray },
  featureIconWrap:   { width: 48, height: 48, borderRadius: 12, backgroundColor: COLORS.primary + '15', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  featureTitle:      { fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 4 },
  featureDesc:       { fontSize: FONTS.xs, color: COLORS.gray, lineHeight: 18 },

  // AI
  aiSection:         { padding: SPACING.xl, paddingVertical: 48 },
  aiBadge:           { backgroundColor: 'rgba(255,107,53,0.15)', borderWidth: 1, borderColor: 'rgba(255,107,53,0.35)', alignSelf: 'flex-start', paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.round, marginBottom: SPACING.md },
  aiBadgeText:       { color: COLORS.primary, fontSize: FONTS.xs, fontWeight: FONTS.bold, letterSpacing: 1 },
  aiTitle:           { fontSize: isWeb ? 36 : 28, fontWeight: '900', color: COLORS.white, marginBottom: SPACING.md, lineHeight: isWeb ? 44 : 36 },
  aiSub:             { fontSize: FONTS.md, color: 'rgba(255,255,255,0.65)', lineHeight: 24, marginBottom: SPACING.xl, maxWidth: 480 },
  aiFeatureRow:      { marginBottom: SPACING.sm },
  aiFeatureText:     { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.sm, lineHeight: 22 },
  aiCta:             { backgroundColor: COLORS.primary, alignSelf: 'flex-start', paddingHorizontal: SPACING.xl, paddingVertical: 14, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  aiCtaText:         { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.md },

  // Steps
  stepCard:          { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.lg, backgroundColor: COLORS.offWhite, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.md },
  stepNum:           { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepNumText:       { color: COLORS.white, fontWeight: '900', fontSize: FONTS.lg },
  stepTitle:         { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 4 },
  stepDesc:          { fontSize: FONTS.sm, color: COLORS.gray, lineHeight: 20 },

  // Final CTA
  finalCta:          { padding: SPACING.xl, paddingVertical: 56, alignItems: 'center' },
  finalCtaTitle:     { fontSize: isWeb ? 36 : 28, fontWeight: '900', color: COLORS.white, textAlign: 'center', lineHeight: isWeb ? 44 : 36, marginBottom: SPACING.md },
  finalCtaSub:       { fontSize: FONTS.md, color: 'rgba(255,255,255,0.7)', textAlign: 'center', lineHeight: 24, marginBottom: SPACING.xl, maxWidth: 380 },
  finalCtaBtn:       { backgroundColor: COLORS.white, paddingHorizontal: SPACING.xxl, paddingVertical: 16, borderRadius: RADIUS.round, ...SHADOWS.large },
  finalCtaBtnText:   { color: COLORS.primary, fontWeight: '900', fontSize: FONTS.lg },
  finalCtaLink:      { color: 'rgba(255,255,255,0.6)', marginTop: 16, fontSize: FONTS.sm },

  // Footer
  footer:            { backgroundColor: COLORS.secondary, padding: SPACING.xl, alignItems: 'center' },
  footerLogo:        { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginBottom: SPACING.sm },
  footerSub:         { color: 'rgba(255,255,255,0.35)', fontSize: FONTS.xs, marginBottom: 4 },
});
