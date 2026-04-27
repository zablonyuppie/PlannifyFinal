// ============================================================
// src/screens/Auth/SetPasswordScreen.js
// Shown after Google Sign-In for new users.
// Lets them set a password so they can also use email login.
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import InputField   from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { setPasswordAfterGoogleSignIn } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function SetPasswordScreen({ navigation }) {
  const { userProfile }    = useAuth();
  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [errors,    setErrors]    = useState({});
  const [loading,   setLoading]   = useState(false);
  const [skipped,   setSkipped]   = useState(false);

  const validate = () => {
    const e = {};
    if (!password)              e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Password must be 6+ characters';
    if (password !== confirm)   e.confirm  = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSetPassword = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await setPasswordAfterGoogleSignIn(password);
      Alert.alert(
        '✅ Password Set!',
        'You can now also log in using your email and this password.',
        [{ text: 'Continue', onPress: () => navigation.replace(
          userProfile?.role === 'organizer' ? 'OrganizerMain' : 'AttendeeMain'
        )}]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to set password. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    // User can skip — they will only be able to use Google to log in
    navigation.replace(
      userProfile?.role === 'organizer' ? 'OrganizerMain' : 'AttendeeMain'
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Google avatar display */}
      <View style={styles.iconWrap}>
        <Text style={{ fontSize: 48 }}>🔐</Text>
      </View>

      <Text style={styles.title}>Set a Password</Text>
      <Text style={styles.subtitle}>
        You signed in with Google. Would you like to set a password so you can
        also log in with your email address?
      </Text>

      {/* Info box */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoText}>
          💡 This is optional. You can always log in with Google without a password.
        </Text>
      </View>

      <InputField
        label="New Password"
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
        title="Set Password & Continue"
        onPress={handleSetPassword}
        loading={loading}
        style={{ marginTop: SPACING.sm }}
      />

      <CustomButton
        title="Skip for Now"
        onPress={handleSkip}
        variant="ghost"
        style={{ marginTop: SPACING.sm }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:   { flexGrow: 1, padding: SPACING.lg, paddingTop: 80, backgroundColor: COLORS.background },
  iconWrap:    { alignItems: 'center', marginBottom: SPACING.lg },
  title:       { fontSize: 28, fontWeight: '800', color: COLORS.secondary, textAlign: 'center', marginBottom: SPACING.sm },
  subtitle:    { fontSize: FONTS.md, color: COLORS.gray, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  infoBanner:  { backgroundColor: COLORS.primary + '15', borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
  infoText:    { fontSize: FONTS.sm, color: COLORS.darkGray, lineHeight: 20 },
});
