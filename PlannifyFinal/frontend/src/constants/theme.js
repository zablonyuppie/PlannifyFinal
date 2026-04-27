// ============================================================
// src/constants/theme.js
// ============================================================

export const COLORS = {
  primary: '#FF6B35', primaryDark: '#E55A25', primaryLight: '#FF8C5A',
  secondary: '#0A0E27', secondaryLight: '#151A3A',
  white: '#FFFFFF', offWhite: '#F8F9FF', lightGray: '#E8ECF4',
  gray: '#9BA3BF', darkGray: '#4A5169', black: '#000000',
  success: '#00C896', warning: '#FFB020', error: '#FF4D4D', info: '#4D9FFF',
  background: '#F0F2F8', surface: '#FFFFFF',
};

export const FONTS = {
  xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, xxxl: 30, display: 36,
  regular: '400', medium: '500', semiBold: '600', bold: '700', extraBold: '800',
};

export const SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };

export const RADIUS = { sm: 6, md: 12, lg: 18, xl: 24, round: 100 };

export const SHADOWS = {
  small:  { shadowColor: '#000', shadowOffset: { width: 0, height: 2 },  shadowOpacity: 0.08, shadowRadius: 4,  elevation: 3 },
  medium: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 },  shadowOpacity: 0.12, shadowRadius: 8,  elevation: 6 },
  large:  { shadowColor: '#000', shadowOffset: { width: 0, height: 8 },  shadowOpacity: 0.18, shadowRadius: 16, elevation: 12 },
};

export const EVENT_CATEGORIES = [
  { id: 'music',     label: 'Music',     color: '#FF6B9D', icon: '🎵' },
  { id: 'sports',    label: 'Sports',    color: '#4CAF50', icon: '⚽' },
  { id: 'tech',      label: 'Tech',      color: '#2196F3', icon: '💻' },
  { id: 'arts',      label: 'Arts',      color: '#9C27B0', icon: '🎨' },
  { id: 'food',      label: 'Food',      color: '#FF9800', icon: '🍽️' },
  { id: 'education', label: 'Education', color: '#00BCD4', icon: '📚' },
  { id: 'business',  label: 'Business',  color: '#607D8B', icon: '💼' },
  { id: 'other',     label: 'Other',     color: '#78909C', icon: '📅' },
];
