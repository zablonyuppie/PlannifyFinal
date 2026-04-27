// ============================================================
// src/components/LoadingScreen.js
// ============================================================

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

const LoadingScreen = ({ message = 'Loading...' }) => (
  <View style={{ flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={{ marginTop: 16, fontSize: FONTS.md, color: COLORS.gray }}>{message}</Text>
  </View>
);

export default LoadingScreen;
