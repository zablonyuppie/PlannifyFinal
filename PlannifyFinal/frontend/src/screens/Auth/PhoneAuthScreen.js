// ============================================================
// src/screens/Auth/PhoneAuthScreen.js
// Phone signup with: OTP → Name → Password → Role
// Full profile creation after phone verification
// ============================================================

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import InputField   from '../../components/InputField';
import { setupRecaptcha, sendOtp, verifyOtp, setPasswordAfterGoogleSignIn } from '../../services/authService';

// stage: 'phone' → 'otp' → 'profile'
export default function PhoneAuthScreen({ navigation, route }) {
  const defaultRole = route.params?.role || 'attendee';

  const [stage,     setStage]     = useState('phone');
  const [phone,     setPhone]     = useState('');
  const [phoneErr,  setPhoneErr]  = useState('');
  const [otp,       setOtp]       = useState(['','','','','','']);
  const [otpErr,    setOtpErr]    = useState('');
  const [timer,     setTimer]     = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Profile stage
  const [name,      setName]      = useState('');
  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [role,      setRole]      = useState(defaultRole);
  const [nameErr,   setNameErr]   = useState('');
  const [passErr,   setPassErr]   = useState('');
  const [confErr,   setConfErr]   = useState('');

  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [formatted, setFormatted] = useState('');

  const otpRefs = useRef([]);

  // Timer countdown
  useEffect(() => {
    if (stage !== 'otp') return;
    setTimer(60); setCanResend(false);
    const iv = setInterval(() => {
      setTimer(p => { if (p <= 1) { clearInterval(iv); setCanResend(true); return 0; } return p - 1; });
    }, 1000);
    return () => clearInterval(iv);
  }, [stage]);

  // Init reCAPTCHA on mount
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const t = setTimeout(() => {
      try { setupRecaptcha('recaptcha-container'); } catch {}
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const formatPhone = (raw) => {
    const c = raw.replace(/[\s-]/g, '');
    if (c.startsWith('+'))   return c;
    if (c.startsWith('254')) return '+' + c;
    if (c.startsWith('0'))   return '+254' + c.slice(1);
    return '+254' + c;
  };

  // STAGE 1: Send OTP
  const handleSendOtp = async () => {
    setError('');
    if (!phone || phone.replace(/\D/g, '').length < 9) {
      setPhoneErr('Enter a valid phone number e.g. 0712345678');
      return;
    }
    setPhoneErr('');
    setLoading(true);
    try {
      const e164 = formatPhone(phone);
      setFormatted(e164);
      if (Platform.OS === 'web') setupRecaptcha('recaptcha-container');
      await sendOtp(e164);
      setStage('otp');
    } catch (err) {
      setError(
        err.code === 'auth/invalid-phone-number'  ? 'Invalid phone number. Use: 0712345678' :
        err.code === 'auth/too-many-requests'     ? 'Too many attempts. Wait a moment.' :
        `Failed to send code: ${err.message}`
      );
    } finally { setLoading(false); }
  };

  // STAGE 2: Verify OTP
  const handleVerifyOtp = async (code) => {
    const c = code || otp.join('');
    if (c.length < 6) { setOtpErr('Enter the complete 6-digit code'); return; }
    setOtpErr(''); setLoading(true);
    try {
      // Verify with empty name/role — we collect them in next stage
      await verifyOtp(c, role, '');
      // Move to profile collection stage
      setStage('profile');
    } catch (err) {
      setError(
        err.code === 'auth/invalid-verification-code' ? 'Incorrect code. Try again.' :
        err.code === 'auth/code-expired'              ? 'Code expired. Request a new one.' :
        `Verification failed: ${err.message}`
      );
    } finally { setLoading(false); }
  };

  // STAGE 3: Save profile (name, password, role)
  const handleSaveProfile = async () => {
    setError('');
    let valid = true;
    if (!name.trim())            { setNameErr('Full name is required');           valid = false; } else setNameErr('');
    if (!password)               { setPassErr('Password is required');            valid = false; }
    else if (password.length < 6){ setPassErr('Password must be 6+ characters'); valid = false; } else setPassErr('');
    if (password !== confirm)    { setConfErr('Passwords do not match');          valid = false; } else setConfErr('');
    if (!valid) return;

    setLoading(true);
    try {
      // Import and update the user's Firestore profile with name and role
      const { auth, db } = await import('../../services/firebase');
      const { updateProfile } = await import('firebase/auth');
      const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');

      const user = auth.currentUser;
      if (!user) throw new Error('No user found. Please try again.');

      // Update display name in Firebase Auth
      await updateProfile(user, { displayName: name.trim() });

      // Update Firestore profile with name and role
      await updateDoc(doc(db, 'users', user.uid), {
        name:      name.trim(),
        role,
        phone:     formatted,
        updatedAt: serverTimestamp(),
      });

      // Set password so user can also log in with phone + password
      await setPasswordAfterGoogleSignIn(password);

    } catch (err) {
      console.error('Profile save error:', err);
      setError(`Failed to save profile: ${err.message}`);
    } finally { setLoading(false); }
    // AuthContext detects the logged-in user and navigates automatically
  };

  // OTP box input
  const handleOtpChange = (val, i) => {
    const next = [...otp]; next[i] = val;
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
    if (i === 5 && val) {
      const code = [...next].join('');
      if (code.length === 6) handleVerifyOtp(code);
    }
  };

  const handleOtpKey = (e, i) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[i] && i > 0)
      otpRefs.current[i - 1]?.focus();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }} keyboardShouldPersistTaps="handled">
      {Platform.OS === 'web' && <div id="recaptcha-container" />}

      <LinearGradient colors={[COLORS.secondary, '#1A2151']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: FONTS.md }}>← Back</Text>
        </TouchableOpacity>

        {stage === 'phone'   && <Text style={styles.headerEmoji}>📱</Text>}
        {stage === 'otp'     && <Text style={styles.headerEmoji}>💬</Text>}
        {stage === 'profile' && <Text style={styles.headerEmoji}>👤</Text>}

        <Text style={styles.headerTitle}>
          {stage === 'phone'   ? 'Phone Sign Up'        :
           stage === 'otp'     ? 'Verify Your Phone'    :
                                 'Complete Your Profile'}
        </Text>
        <Text style={styles.headerSub}>
          {stage === 'phone'   ? 'Enter your Kenyan phone number'   :
           stage === 'otp'     ? `Code sent to ${formatted}`        :
                                 'Almost done — fill in your details'}
        </Text>
      </LinearGradient>

      <View style={styles.body}>
        {/* Error banner */}
        {error ? (
          <View style={styles.errBanner}><Text style={styles.errText}>⚠️ {error}</Text></View>
        ) : null}

        {/* ===== STAGE: PHONE ===== */}
        {stage === 'phone' && (
          <>
            <InputField
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. 0712345678"
              keyboardType="phone-pad"
              icon="📱"
              error={phoneErr}
            />
            <Text style={styles.hint}>Supported formats: 0712345678 or +254712345678</Text>
            <CustomButton
              title="Send Verification Code 💬"
              onPress={handleSendOtp}
              loading={loading}
              style={{ marginTop: SPACING.sm }}
            />
          </>
        )}

        {/* ===== STAGE: OTP ===== */}
        {stage === 'otp' && (
          <>
            <Text style={styles.otpInstruction}>
              Enter the 6-digit code we sent to{'\n'}
              <Text style={{ color: COLORS.primary, fontWeight: FONTS.bold }}>{formatted}</Text>
            </Text>

            <View style={styles.otpRow}>
              {otp.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={r => otpRefs.current[i] = r}
                  style={[styles.otpBox, digit && styles.otpBoxFilled]}
                  value={digit}
                  onChangeText={v => handleOtpChange(v.slice(-1), i)}
                  onKeyPress={e => handleOtpKey(e, i)}
                  keyboardType="numeric"
                  maxLength={1}
                  textAlign="center"
                  selectTextOnFocus
                />
              ))}
            </View>

            {loading && (
              <View style={{ alignItems: 'center', marginBottom: SPACING.md }}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={{ color: COLORS.gray, fontSize: FONTS.sm, marginTop: 6 }}>Verifying...</Text>
              </View>
            )}

            <View style={styles.resendRow}>
              {canResend
                ? <TouchableOpacity onPress={() => { setOtp(['','','','','','']); setStage('phone'); setTimeout(handleSendOtp, 300); }}>
                    <Text style={styles.resendLink}>Resend Code</Text>
                  </TouchableOpacity>
                : <Text style={styles.timerText}>Resend in {timer}s</Text>
              }
            </View>

            <TouchableOpacity onPress={() => setStage('phone')} style={{ alignItems: 'center', marginTop: SPACING.sm }}>
              <Text style={{ color: COLORS.gray, fontSize: FONTS.sm }}>← Change phone number</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ===== STAGE: PROFILE ===== */}
        {stage === 'profile' && (
          <>
            <View style={styles.successNote}>
              <Text style={styles.successNoteText}>
                ✅ Phone verified! Now complete your profile.
              </Text>
            </View>

            <InputField
              label="Full Name *"
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              icon="👤"
              autoCapitalize="words"
              error={nameErr}
            />

            <InputField
              label="Password *"
              value={password}
              onChangeText={setPassword}
              placeholder="Min. 6 characters"
              icon="🔒"
              secureText
              error={passErr}
            />
            <Text style={styles.hint}>
              Set a password so you can also log in with your phone number + password later
            </Text>

            <InputField
              label="Confirm Password *"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Repeat your password"
              icon="🔒"
              secureText
              error={confErr}
            />

            {/* Role selection */}
            <Text style={{ fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.darkGray, marginBottom: SPACING.sm }}>
              I want to...
            </Text>
            <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg }}>
              {[
                { value: 'attendee',  label: '🎟️  Attend Events',  desc: 'Browse and book tickets' },
                { value: 'organizer', label: '🎪  Organize Events', desc: 'Create and manage events' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setRole(opt.value)}
                  style={{
                    flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 2,
                    borderColor:     role === opt.value ? COLORS.primary : COLORS.lightGray,
                    backgroundColor: role === opt.value ? COLORS.primary + '10' : COLORS.white,
                  }}
                >
                  <Text style={{ fontSize: FONTS.sm, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 4 }}>{opt.label}</Text>
                  <Text style={{ fontSize: FONTS.xs, color: COLORS.gray }}>{opt.desc}</Text>
                  {role === opt.value && (
                    <View style={{ position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: COLORS.white, fontSize: 10, fontWeight: FONTS.bold }}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <CustomButton
              title="Complete Sign Up ✅"
              onPress={handleSaveProfile}
              loading={loading}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header:          { paddingTop: 60, paddingBottom: SPACING.xl, paddingHorizontal: SPACING.lg, alignItems: 'center' },
  backBtn:         { position: 'absolute', top: 60, left: SPACING.lg },
  headerEmoji:     { fontSize: 48, marginBottom: SPACING.sm },
  headerTitle:     { fontSize: 26, fontWeight: '800', color: COLORS.white, textAlign: 'center' },
  headerSub:       { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.6)', marginTop: 4, textAlign: 'center' },
  body:            { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  errBanner:       { backgroundColor: '#FDECEC', borderRadius: 8, padding: 12, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#FF4D4D' },
  errText:         { color: '#9B2626', fontSize: 14, fontWeight: '500' },
  hint:            { fontSize: FONTS.xs, color: COLORS.gray, marginTop: -SPACING.sm, marginBottom: SPACING.md },
  otpInstruction:  { fontSize: FONTS.md, color: COLORS.darkGray, textAlign: 'center', lineHeight: 24, marginBottom: SPACING.lg },
  otpRow:          { flexDirection: 'row', justifyContent: 'center', gap: SPACING.sm, marginBottom: SPACING.lg },
  otpBox:          { width: 48, height: 58, borderWidth: 2, borderColor: COLORS.lightGray, borderRadius: RADIUS.md, fontSize: 22, fontWeight: FONTS.bold, color: COLORS.secondary, backgroundColor: COLORS.white, textAlign: 'center' },
  otpBoxFilled:    { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  resendRow:       { alignItems: 'center', marginBottom: SPACING.md },
  resendLink:      { color: COLORS.primary, fontWeight: FONTS.bold, fontSize: FONTS.md },
  timerText:       { color: COLORS.gray, fontSize: FONTS.sm },
  successNote:     { backgroundColor: '#E8F5EE', borderRadius: 8, padding: 12, marginBottom: SPACING.lg, borderLeftWidth: 4, borderLeftColor: '#00C896' },
  successNoteText: { color: '#2D7D5A', fontSize: FONTS.sm, fontWeight: '500' },
});