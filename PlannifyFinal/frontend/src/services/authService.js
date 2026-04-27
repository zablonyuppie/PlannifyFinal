// ============================================================
// src/services/authService.js
// All auth methods with proper email verification
// ============================================================

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut, updateProfile,
  sendEmailVerification, reload,
  GoogleAuthProvider, signInWithPopup,
  signInWithPhoneNumber, RecaptchaVerifier,
  updatePassword,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// ============================================================
// EMAIL + PASSWORD
// ============================================================

export const registerUser = async (email, password, name, role) => {
  // Step 1 — Create auth account
  const { user } = await createUserWithEmailAndPassword(auth, email, password);

  // Step 2 — Set display name
  await updateProfile(user, { displayName: name });

  // Step 3 — Send verification email
  // actionCodeSettings tells Firebase where to redirect after verification
  const actionCodeSettings = {
    url:              'http://localhost:8081',
    handleCodeInApp:  false,
  };

  try {
    await sendEmailVerification(user, actionCodeSettings);
    console.log('Verification email sent to:', email);
  } catch (verifyErr) {
    // Log but don't throw — account is created, email may still send
    console.warn('Verification email error:', verifyErr.message);
  }

  // Step 4 — Save profile to Firestore
  await setDoc(doc(db, 'users', user.uid), {
    uid:           user.uid,
    name,
    email,
    role,
    phone:         '',
    bio:           '',
    fcmTokens:     [],
    emailVerified: false,
    provider:      'email',
    createdAt:     serverTimestamp(),
    updatedAt:     serverTimestamp(),
    isActive:      true,
  });

  // Step 5 — Sign out so user must verify email before logging in
  await signOut(auth);

  return user;
};

export const loginUser = async (email, password) => {
  const { user } = await signInWithEmailAndPassword(auth, email, password);

  // Reload to get latest emailVerified status
  await reload(user);

  if (!user.emailVerified) {
    // Sign out unverified user
    await signOut(auth);
    const err  = new Error(
      'Please verify your email before logging in.\n\n' +
      'Check your inbox (and spam folder) for an email from Firebase.\n\n' +
      'If you did not receive it, try registering again.'
    );
    err.code = 'auth/email-not-verified';
    throw err;
  }

  // Update Firestore emailVerified flag
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      emailVerified: true,
      lastLoginAt:   serverTimestamp(),
    });
  } catch {}

  return user;
};

export const resendVerificationEmail = async (email, password) => {
  // Sign in temporarily to get the user object
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(user, { url: 'http://localhost:8081', handleCodeInApp: false });
  await signOut(auth); // Sign out again — must verify first
};

// ============================================================
// GOOGLE SIGN-IN
// ============================================================

export const googleSignIn = async (role = 'attendee') => {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');

  const result    = await signInWithPopup(auth, provider);
  const user      = result.user;
  const profileSnap = await getDoc(doc(db, 'users', user.uid));

  if (!profileSnap.exists()) {
    // New Google user — create profile
    await setDoc(doc(db, 'users', user.uid), {
      uid:           user.uid,
      name:          user.displayName || '',
      email:         user.email || '',
      role,
      phone:         user.phoneNumber || '',
      bio:           '',
      fcmTokens:     [],
      emailVerified: true,
      provider:      'google',
      passwordSet:   false,
      createdAt:     serverTimestamp(),
      updatedAt:     serverTimestamp(),
      isActive:      true,
    });
    return { user, isNewUser: true, needsPasswordSetup: true };
  }

  return { user, isNewUser: false, needsPasswordSetup: false };
};

export const setPasswordAfterGoogleSignIn = async (password) => {
  const user = auth.currentUser;
  if (!user) throw new Error('No user logged in');
  await updatePassword(user, password);
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      passwordSet: true,
      updatedAt:   serverTimestamp(),
    });
  } catch {}
};

// ============================================================
// PHONE NUMBER
// ============================================================

export const setupRecaptcha = (containerId = 'recaptcha-container') => {
  if (window.recaptchaVerifier) {
    try { window.recaptchaVerifier.clear(); } catch {}
    window.recaptchaVerifier = null;
  }
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {},
    'expired-callback': () => {
      window.recaptchaVerifier = null;
    },
  });
  return window.recaptchaVerifier;
};

export const sendOtp = async (phoneNumber) => {
  const appVerifier = window.recaptchaVerifier;
  if (!appVerifier) throw new Error('reCAPTCHA not ready. Please refresh and try again.');
  const confirmationResult       = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  window.confirmationResult      = confirmationResult;
  return confirmationResult;
};

export const verifyOtp = async (otp, role = 'attendee', name = '') => {
  const confirmationResult = window.confirmationResult;
  if (!confirmationResult) throw new Error('No OTP was sent. Please request a new code.');

  const result = await confirmationResult.confirm(otp);
  const user   = result.user;

  const profileSnap = await getDoc(doc(db, 'users', user.uid));

  if (!profileSnap.exists()) {
    // Create basic profile — will be updated in profile stage
    await setDoc(doc(db, 'users', user.uid), {
      uid:           user.uid,
      name:          name || user.displayName || '',
      email:         user.email || '',
      role,
      phone:         user.phoneNumber || '',
      bio:           '',
      fcmTokens:     [],
      emailVerified: true,
      provider:      'phone',
      createdAt:     serverTimestamp(),
      updatedAt:     serverTimestamp(),
      isActive:      true,
    });
  }

  return { user, isNewUser: !profileSnap.exists() };
};

// ============================================================
// SHARED
// ============================================================

export const logoutUser    = async () => { await signOut(auth); };
export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
};