// ============================================================
// src/components/CustomButton.js
// ============================================================

import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const CustomButton = ({ title, onPress, loading = false, disabled = false, variant = 'primary', fullWidth = true, style, textStyle, icon }) => {
  const off = disabled || loading;
  const containerStyles = [styles.base, styles[variant] ?? styles.primary, fullWidth && styles.fullWidth, off && styles.disabled, style];
  const labelStyles     = [styles.label, styles[`${variant}Label`] ?? styles.primaryLabel, textStyle];
  return (
    <TouchableOpacity style={containerStyles} onPress={onPress} disabled={off} activeOpacity={0.8}>
      {loading
        ? <ActivityIndicator color={variant === 'outline' ? COLORS.primary : COLORS.white} size="small" />
        : <View style={styles.row}>{icon && <Text style={styles.icon}>{icon}</Text>}<Text style={labelStyles}>{title}</Text></View>
      }
    </TouchableOpacity>
  );
};

export default CustomButton;

const styles = StyleSheet.create({
  base:          { height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.lg, ...SHADOWS.small },
  fullWidth:     { alignSelf: 'stretch' },
  primary:       { backgroundColor: COLORS.primary },
  secondary:     { backgroundColor: COLORS.secondary },
  outline:       { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.primary },
  danger:        { backgroundColor: COLORS.error },
  ghost:         { backgroundColor: 'transparent' },
  disabled:      { opacity: 0.5 },
  label:         { fontSize: FONTS.md, fontWeight: FONTS.bold, letterSpacing: 0.4 },
  primaryLabel:  { color: COLORS.white },
  secondaryLabel:{ color: COLORS.white },
  outlineLabel:  { color: COLORS.primary },
  dangerLabel:   { color: COLORS.white },
  ghostLabel:    { color: COLORS.primary },
  row:           { flexDirection: 'row', alignItems: 'center' },
  icon:          { fontSize: FONTS.md, marginRight: SPACING.xs },
});
