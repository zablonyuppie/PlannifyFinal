// ============================================================
// src/components/EmptyState.js
// ============================================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const EmptyState = ({ emoji = '📭', title, message, action }) => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl }}>
    <Text style={{ fontSize: 64, marginBottom: SPACING.md }}>{emoji}</Text>
    {title   && <Text style={{ fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.secondary, textAlign: 'center', marginBottom: SPACING.sm }}>{title}</Text>}
    {message && <Text style={{ fontSize: FONTS.md, color: COLORS.gray, textAlign: 'center', lineHeight: 22 }}>{message}</Text>}
    {action  && <View style={{ marginTop: SPACING.lg }}>{action}</View>}
  </View>
);

export default EmptyState;
