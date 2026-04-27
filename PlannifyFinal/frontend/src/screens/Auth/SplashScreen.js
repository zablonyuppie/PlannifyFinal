import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING } from '../../constants/theme';

export default function SplashScreen({ navigation }) {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 1, duration: 900,  useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 900,  useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 7,    useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => navigation.replace('Login'), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <LinearGradient
      colors={['#0A0E27', '#151A3A', '#1f2a5e']}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={{ alignItems: 'center', opacity: fade, transform: [{ translateY: slide }, { scale }] }}>
        <View style={{ width: 110, height: 110, borderRadius: 28, backgroundColor: 'rgba(255,107,53,0.15)', borderWidth: 2, borderColor: 'rgba(255,107,53,0.4)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg }}>
          <Text style={{ fontSize: 56 }}>🎟️</Text>
        </View>
        <Text style={{ fontSize: 42, fontWeight: '900', color: COLORS.white, letterSpacing: 2 }}>Plannify</Text>
        <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 4, letterSpacing: 3 }}>EVENTS</Text>
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: SPACING.sm }}>Discover · Book · Experience</Text>
        <View style={{ flexDirection: 'row', marginTop: SPACING.xl, gap: 8 }}>
          {[0,1,2].map(i => (
            <View key={i} style={{ width: i===1?20:7, height:7, borderRadius:4, backgroundColor: i===1?COLORS.primary:'rgba(255,255,255,0.25)' }} />
          ))}
        </View>
      </Animated.View>
      <Text style={{ position: 'absolute', bottom: SPACING.xl, fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
        Laikipia University — BICT 413
      </Text>
    </LinearGradient>
  );
}
