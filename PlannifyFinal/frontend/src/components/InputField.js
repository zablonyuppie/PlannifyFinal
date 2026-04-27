// ============================================================
// src/components/InputField.js
// ============================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const InputField = ({ label, value, onChangeText, placeholder, error, secureText = false, keyboardType = 'default', multiline = false, icon, style, editable = true, autoCapitalize = 'none', returnKeyType, onSubmitEditing, inputRef }) => {
  const [show,    setShow]    = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.wrap, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.box, focused && styles.focused, !!error && styles.errBorder, !editable && styles.disabled]}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <TextInput
          ref={inputRef}
          style={[styles.input, multiline && styles.multi]}
          value={value} onChangeText={onChangeText} placeholder={placeholder}
          placeholderTextColor={COLORS.gray} secureTextEntry={secureText && !show}
          keyboardType={keyboardType} multiline={multiline} numberOfLines={multiline ? 4 : 1}
          editable={editable} autoCapitalize={autoCapitalize} returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
        {secureText && <TouchableOpacity onPress={() => setShow(!show)}><Text style={styles.eye}>{show ? '🙈' : '👁️'}</Text></TouchableOpacity>}
      </View>
      {!!error && <Text style={styles.err}>⚠️ {error}</Text>}
    </View>
  );
};

export default InputField;

const styles = StyleSheet.create({
  wrap:      { marginBottom: SPACING.md },
  label:     { fontSize: FONTS.sm, fontWeight: FONTS.semiBold, color: COLORS.darkGray, marginBottom: SPACING.xs },
  box:       { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.offWhite, borderWidth: 1.5, borderColor: COLORS.lightGray, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, minHeight: 50 },
  focused:   { borderColor: COLORS.primary, backgroundColor: COLORS.white },
  errBorder: { borderColor: COLORS.error },
  disabled:  { opacity: 0.6, backgroundColor: COLORS.lightGray },
  icon:      { fontSize: 18, marginRight: SPACING.sm },
  input:     { flex: 1, fontSize: FONTS.md, color: COLORS.secondary, paddingVertical: SPACING.sm },
  multi:     { height: 100, paddingTop: SPACING.sm },
  eye:       { fontSize: 18, padding: SPACING.xs },
  err:       { fontSize: FONTS.xs, color: COLORS.error, marginTop: 4, marginLeft: 4 },
});
