// src/lib/auth.js
// ─────────────────────────────────────────────────────────────
// PURPOSE: All Firebase Auth operations in one place.
// VIVA POINT: Separating auth logic from components = single
//             responsibility principle. If we switch from
//             Firebase to Supabase, only this file changes.
// ─────────────────────────────────────────────────────────────

import {
  createUserWithEmailAndPassword, // register new user
  signInWithEmailAndPassword,     // email/password login
  signInWithPopup,               // Google SSO popup
  signOut,                       // logout
  updateProfile,                 // set displayName on Auth profile
  sendPasswordResetEmail,        // password reset email
  onAuthStateChanged,            // session persistence listener
} from 'firebase/auth'

import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from './firebase'

// ── REGISTER ────────────────────────────────────────────────
// Creates Firebase Auth account + Firestore user document.
// Both must succeed — if Firestore write fails, we still have
// a broken account. Handled with try/catch in authStore.
export async function registerUser(email, password, name) {
  // Step 1: Create the Auth account (email + hashed password)
  const { user } = await createUserWithEmailAndPassword(auth, email, password)

  // Step 2: Set displayName so user.displayName works everywhere
  await updateProfile(user, { displayName: name })

  // Step 3: Create user document in Firestore.
  // doc(db, 'collection', 'documentId') — uid is the document ID
  // This links Auth identity to our custom database profile.
  await setDoc(doc(db, 'users', user.uid), {
    name,
    email,
    avatarUrl:     null,
    timezone:      Intl.DateTimeFormat().resolvedOptions().timeZone,
    dailyGoalMin:  120,   // default: 2 hours/day study goal
    sessionLength: 25,    // default Pomodoro length
    createdAt:     serverTimestamp(), // Firestore server time (not client)
  })

  // Step 4: Seed the streak document — must always exist
  // so reads never return null when the user does their first session
  await setDoc(doc(db, 'users', user.uid, 'streaks', 'current'), {
    count:         0,
    longest:       0,
    lastStudyDate: null,
  })

  return user
}

// ── LOGIN ────────────────────────────────────────────────────
// Firebase handles comparing the password hash server-side.
// On success returns a UserCredential — we only need .user
export async function loginUser(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password)
  return user
}

// ── GOOGLE SSO ───────────────────────────────────────────────
// signInWithPopup opens a Google account picker in a new window.
// additionalUserInfo.isNewUser tells us if it's their first Google login.
export async function loginWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider)
  const { user } = result

  // Only create Firestore doc on first-ever Google login
  // On subsequent logins, the doc already exists — skip to avoid overwriting
  const isNew = result._tokenResponse?.isNewUser
  if (isNew) {
    await setDoc(doc(db, 'users', user.uid), {
      name:          user.displayName,
      email:         user.email,
      avatarUrl:     user.photoURL,
      timezone:      Intl.DateTimeFormat().resolvedOptions().timeZone,
      dailyGoalMin:  120,
      sessionLength: 25,
      createdAt:     serverTimestamp(),
    })
    await setDoc(doc(db, 'users', user.uid, 'streaks', 'current'), {
      count: 0, longest: 0, lastStudyDate: null,
    })
  }
  return user
}

// ── LOGOUT ───────────────────────────────────────────────────
// signOut clears the session from IndexedDB (Firebase's storage).
// The onAuthStateChanged listener in App.jsx fires with null,
// which causes the ProtectedRoute to redirect to /login.
export async function logoutUser() {
  await signOut(auth)
}

// ── PASSWORD RESET ───────────────────────────────────────────
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email)
}

// ── AUTH STATE LISTENER ──────────────────────────────────────
// VIVA POINT: Firebase persists the session to IndexedDB automatically.
// onAuthStateChanged fires immediately on page load with either:
//   - null     → no active session (user logged out)
//   - User obj → valid session found (user stays logged in after refresh)
// Returns an unsubscribe function — call it on component unmount
// to prevent memory leaks.
export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback)
}
