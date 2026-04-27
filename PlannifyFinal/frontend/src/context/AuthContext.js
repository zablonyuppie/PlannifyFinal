// ============================================================
// src/context/AuthContext.js
// Fixed: unverified email users are signed out immediately
// so they stay on the auth screen after registration
// ============================================================
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUserProfile, logoutUser } from '../services/authService';

const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
  const [user,        setUser]        = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {

        // ---- KEY FIX ----
        // If user signed in with email but has NOT verified yet,
        // sign them out immediately and stay on auth screens.
        // This stops the auto-redirect after registration.
        const isEmailProvider = firebaseUser.providerData
          .some(p => p.providerId === 'password');

        if (isEmailProvider && !firebaseUser.emailVerified) {
          // Sign out silently — user must verify email first
          await signOut(auth);
          setUser(null);
          setUserProfile(null);
          setLoading(false);
          return;
        }

        // User is verified (email or Google or phone) — load their profile
        setUser(firebaseUser);
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUserProfile(profile);
        } catch (e) {
          console.error('Profile load error:', e);
        }

      } else {
        setUser(null);
        setUserProfile(null);
      }

      setLoading(false);
    });

    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      logout:         logoutUser,
      refreshProfile: async () => {
        if (user) setUserProfile(await getUserProfile(user.uid));
      },
      isOrganizer: userProfile?.role === 'organizer',
      isAttendee:  userProfile?.role === 'attendee',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};