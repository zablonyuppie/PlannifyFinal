import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import InputField   from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { loginUser, googleSignIn } from '../../services/authService';
import { validateEmail } from '../../utils/helpers';

export default function LoginScreen({ navigation }) {
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [eErr,      setEErr]      = useState('');
  const [pErr,      setPErr]      = useState('');
  const [formError, setFormError] = useState('');
  const [loading,   setLoading]   = useState(false);
  const [gLoading,  setGLoading]  = useState(false);

  const validate = () => {
    let ok = true; setEErr(''); setPErr('');
    if (!email.trim())              { setEErr('Email is required');           ok = false; }
    else if (!validateEmail(email)) { setEErr('Enter a valid email');         ok = false; }
    if (!password)                  { setPErr('Password is required');        ok = false; }
    else if (password.length < 6)   { setPErr('Password must be 6+ chars');  ok = false; }
    return ok;
  };

  const handleLogin = async () => {
    setFormError(''); if (!validate()) return;
    setLoading(true);
    try { await loginUser(email.trim().toLowerCase(), password); }
    catch (err) {
      const msgs = {
        'auth/user-not-found':     'No account found with this email.',
        'auth/wrong-password':     'Incorrect password.',
        'auth/invalid-credential': 'Invalid email or password.',
        'auth/too-many-requests':  'Too many attempts. Try again later.',
        'auth/email-not-verified': 'Please verify your email first. Check your inbox.',
      };
      setFormError(msgs[err.code] || `Login failed: ${err.message}`);
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setFormError(''); setGLoading(true);
    try {
      const result = await googleSignIn();
      if (result.needsPasswordSetup) navigation.navigate('SetPassword');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user')
        setFormError(`Google sign-in failed: ${err.message}`);
    } finally { setGLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: COLORS.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

        {/* Hero gradient — no Image dependency */}
        <LinearGradient colors={['#0A0E27', '#151A3A', '#1f2a5e']} style={styles.hero}>
          <View style={styles.heroIcon}><Text style={{ fontSize: 48 }}>🎟️</Text></View>
          <Text style={styles.appName}>Plannify Events</Text>
          <Text style={styles.tagline}>Kenya's #1 Event Platform</Text>
        </LinearGradient>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back 👋</Text>

          {formError ? (
            <View style={styles.errBanner}>
              <Text style={styles.errText}>⚠️ {formError}</Text>
            </View>
          ) : null}

          <InputField label="Email Address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" icon="📧" error={eErr} />
          <InputField label="Password" value={password} onChangeText={setPassword} placeholder="Your password" secureText icon="🔒" error={pErr} returnKeyType="go" onSubmitEditing={handleLogin} />

          <CustomButton title="Sign In" onPress={handleLogin} loading={loading} style={{ marginTop: SPACING.sm }} />

          <View style={styles.divider}>
            <View style={styles.divLine} />
            <Text style={styles.divText}>or continue with</Text>
            <View style={styles.divLine} />
          </View>

          <TouchableOpacity onPress={handleGoogle} disabled={gLoading} style={[styles.socialBtn, { opacity: gLoading ? 0.7 : 1 }]} activeOpacity={0.8}>
            <Text style={styles.gIcon}>G</Text>
            <Text style={styles.socialTxt}>{gLoading ? 'Connecting...' : 'Continue with Google'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('PhoneAuth', { role: 'attendee' })} style={[styles.socialBtn, { backgroundColor: COLORS.offWhite }]} activeOpacity={0.8}>
            <Text style={{ fontSize: 18, marginRight: SPACING.sm }}>📱</Text>
            <Text style={[styles.socialTxt, { color: COLORS.secondary }]}>Continue with Phone Number</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg }}>
            <Text style={{ color: COLORS.gray, fontSize: FONTS.sm }}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={{ color: COLORS.primary, fontSize: FONTS.sm, fontWeight: FONTS.bold }}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero:      { paddingTop: 60, paddingBottom: 48, alignItems: 'center' },
  heroIcon:  { width: 80, height: 80, borderRadius: 20, backgroundColor: 'rgba(255,107,53,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md, borderWidth: 2, borderColor: 'rgba(255,107,53,0.3)' },
  appName:   { fontSize: 28, fontWeight: '800', color: COLORS.white },
  tagline:   { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4, letterSpacing: 1 },
  card:      { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -24, padding: SPACING.lg, paddingTop: SPACING.xl },
  cardTitle: { fontSize: 24, fontWeight: '700', color: COLORS.secondary, marginBottom: SPACING.lg },
  errBanner: { backgroundColor: '#FDECEC', borderRadius: 8, padding: 12, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#FF4D4D' },
  errText:   { color: '#9B2626', fontSize: 14, fontWeight: '500' },
  divider:   { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.lg },
  divLine:   { flex: 1, height: 1, backgroundColor: COLORS.lightGray },
  divText:   { fontSize: FONTS.sm, color: COLORS.gray, marginHorizontal: SPACING.sm },
  socialBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.lightGray, borderRadius: RADIUS.md, padding: 14, marginBottom: SPACING.sm, ...SHADOWS.small },
  gIcon:     { fontSize: 18, fontWeight: '900', color: '#4285F4', marginRight: SPACING.sm },
  socialTxt: { fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.darkGray },
});
