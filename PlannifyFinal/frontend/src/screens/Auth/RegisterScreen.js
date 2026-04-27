// ============================================================
// src/screens/Auth/RegisterScreen.js
// Sign up with Email, Google, or Phone Number
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import InputField   from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { registerUser, googleSignIn } from '../../services/authService';
import { validateEmail } from '../../utils/helpers';

export default function RegisterScreen({ navigation }) {
  const [name,       setName]       = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [confirm,    setConfirm]    = useState('');
  const [role,       setRole]       = useState('attendee');
  const [errors,     setErrors]     = useState({});
  const [formError,  setFormError]  = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading,    setLoading]    = useState(false);
  const [gLoading,   setGLoading]   = useState(false);

  const validate = () => {
    const e = {};
    if (!name.trim())               e.name     = 'Full name is required';
    if (!email.trim())              e.email    = 'Email is required';
    else if (!validateEmail(email)) e.email    = 'Enter a valid email';
    if (!password)                  e.password = 'Password is required';
    else if (password.length < 6)   e.password = 'Password must be 6+ characters';
    if (password !== confirm)       e.confirm  = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ---- Email registration ----
  const handleRegister = async () => {
    setFormError('');
    setSuccessMsg('');
    if (!validate()) return;
    setLoading(true);
    try {
      console.log('Registering:', email);
      await registerUser(email.trim().toLowerCase(), password, name.trim(), role);
      setSuccessMsg(
        `✅ Account created! We sent a verification email to ${email}. ` +
        `Click the link in the email then come back to log in.`
      );
      setName(''); setEmail(''); setPassword(''); setConfirm('');
    } catch (err) {
      console.error('Register error:', err.code, err.message);
      const msgs = {
        'auth/email-already-in-use':   'This email is already registered. Try signing in.',
        'auth/weak-password':          'Password is too weak. Use at least 6 characters.',
        'auth/invalid-email':          'Invalid email address.',
        'auth/network-request-failed': 'Network error. Check your connection.',
        'auth/api-key-not-valid':      'Firebase API key is invalid. Check firebase.js.',
        'auth/operation-not-allowed':  'Email sign-up is disabled in Firebase Console.',
      };
      setFormError(msgs[err.code] || `Registration failed: ${err.message}`);
    } finally { setLoading(false); }
  };

  // ---- Google sign-up ----
  const handleGoogleSignUp = async () => {
    setFormError('');
    setGLoading(true);
    try {
      const result = await googleSignIn(role);
      if (result.needsPasswordSetup) {
        // New Google user — offer to set a password
        navigation.navigate('SetPassword');
      }
      // Existing Google user — AuthContext handles navigation automatically
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setFormError(`Google sign-up failed: ${err.message}`);
      }
    } finally { setGLoading(false); }
  };

  // ---- Phone sign-up ----
  const handlePhoneSignUp = () => {
    navigation.navigate('PhoneAuth', { role });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back button */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: SPACING.lg }}>
          <Text style={{ color: COLORS.primary, fontSize: FONTS.md }}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join Plannify Events today</Text>

        {/* ---- RED ERROR BANNER ---- */}
        {formError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>⚠️ {formError}</Text>
          </View>
        ) : null}

        {/* ---- GREEN SUCCESS BANNER ---- */}
        {successMsg ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{successMsg}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.goLoginBtn}
            >
              <Text style={styles.goLoginBtnText}>Go to Login →</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* ---- FORM — hidden after success ---- */}
        {!successMsg && (
          <>
            {/* Role selection — shown at top so all methods respect it */}
            <Text style={styles.roleLabel}>I want to...</Text>
            <View style={styles.roleRow}>
              {[
                { value: 'attendee',  label: '🎟️  Attend Events',  desc: 'Browse and book tickets' },
                { value: 'organizer', label: '🎪  Organize Events', desc: 'Create and manage events' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setRole(opt.value)}
                  style={[
                    styles.roleCard,
                    role === opt.value && styles.roleCardActive,
                  ]}
                >
                  <Text style={styles.roleCardLabel}>{opt.label}</Text>
                  <Text style={styles.roleCardDesc}>{opt.desc}</Text>
                  {role === opt.value && (
                    <View style={styles.roleCheck}>
                      <Text style={{ color: COLORS.white, fontSize: 10, fontWeight: FONTS.bold }}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* ---- SIGN UP WITH GOOGLE ---- */}
            <TouchableOpacity
              onPress={handleGoogleSignUp}
              disabled={gLoading}
              style={[styles.socialBtn, { opacity: gLoading ? 0.7 : 1 }]}
              activeOpacity={0.8}
            >
              <Text style={styles.gIcon}>G</Text>
              <Text style={styles.socialBtnText}>
                {gLoading ? 'Connecting to Google...' : 'Sign up with Google'}
              </Text>
            </TouchableOpacity>

            {/* ---- SIGN UP WITH PHONE ---- */}
            <TouchableOpacity
              onPress={handlePhoneSignUp}
              style={[styles.socialBtn, styles.phoneSocialBtn]}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 18, marginRight: SPACING.sm }}>📱</Text>
              <Text style={[styles.socialBtnText, { color: COLORS.secondary }]}>
                Sign up with Phone Number
              </Text>
            </TouchableOpacity>

            {/* ---- DIVIDER ---- */}
            <View style={styles.divider}>
              <View style={styles.divLine} />
              <Text style={styles.divText}>or sign up with email</Text>
              <View style={styles.divLine} />
            </View>

            {/* ---- EMAIL FORM ---- */}
            <InputField
              label="Full Name *"
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              icon="👤"
              autoCapitalize="words"
              error={errors.name}
            />
            <InputField
              label="Email Address *"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              icon="📧"
              keyboardType="email-address"
              error={errors.email}
            />
            <InputField
              label="Password *"
              value={password}
              onChangeText={setPassword}
              placeholder="Min. 6 characters"
              icon="🔒"
              secureText
              error={errors.password}
            />
            <InputField
              label="Confirm Password"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Repeat your password"
              icon="🔒"
              secureText
              error={errors.confirm}
            />

            <CustomButton
              title="Create Account with Email"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: SPACING.sm }}
            />
          </>
        )}

        {/* Sign in link */}
        <View style={styles.signinRow}>
          <Text style={{ color: COLORS.gray, fontSize: FONTS.sm }}>
            Already have an account?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={{ color: COLORS.primary, fontSize: FONTS.sm, fontWeight: FONTS.bold }}>
              Sign In
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:       { padding: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.xxl },
  title:           { fontSize: 30, fontWeight: '800', color: COLORS.secondary },
  subtitle:        { fontSize: FONTS.md, color: COLORS.gray, marginBottom: SPACING.xl },

  // Banners
  errorBanner:     { backgroundColor: '#FDECEC', borderRadius: 8, padding: 12, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#FF4D4D' },
  errorText:       { color: '#9B2626', fontSize: 14, fontWeight: '500' },
  successBanner:   { backgroundColor: '#E8F5EE', borderRadius: 8, padding: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#00C896' },
  successText:     { color: '#2D7D5A', fontSize: 14, fontWeight: '500', lineHeight: 22 },
  goLoginBtn:      { marginTop: 12, backgroundColor: '#00C896', borderRadius: 8, padding: 10, alignItems: 'center' },
  goLoginBtnText:  { color: COLORS.white, fontWeight: '700', fontSize: 14 },

  // Role
  roleLabel:       { fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.darkGray, marginBottom: SPACING.sm },
  roleRow:         { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  roleCard:        { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.lightGray, backgroundColor: COLORS.white },
  roleCardActive:  { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  roleCardLabel:   { fontSize: FONTS.sm, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 4 },
  roleCardDesc:    { fontSize: FONTS.xs, color: COLORS.gray },
  roleCheck:       { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },

  // Social buttons
  socialBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.lightGray, borderRadius: RADIUS.md, padding: 14, marginBottom: SPACING.sm, ...SHADOWS.small },
  phoneSocialBtn:  { backgroundColor: COLORS.offWhite },
  gIcon:           { fontSize: 18, fontWeight: '900', color: '#4285F4', marginRight: SPACING.sm },
  socialBtnText:   { fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.darkGray },

  // Divider
  divider:         { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.lg },
  divLine:         { flex: 1, height: 1, backgroundColor: COLORS.lightGray },
  divText:         { fontSize: FONTS.sm, color: COLORS.gray, marginHorizontal: SPACING.sm },

  // Bottom
  signinRow:       { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg },
});