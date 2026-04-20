// src/stores/authStore.js
// ─────────────────────────────────────────────────────────────
// PURPOSE: Global auth state using Zustand.
// VIVA POINT: Why Zustand over Context API?
//   Context re-renders EVERY consumer on any state change.
//   Zustand lets each component subscribe to only the slice
//   it needs — e.g. a component reading only `user.name`
//   won't re-render when `loading` changes.
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand'
import {
  registerUser,
  loginUser,
  loginWithGoogle,
  logoutUser,
  resetPassword,
} from '../lib/auth'

export const useAuthStore = create((set) => ({
  // ── State ──────────────────────────────────────────────────
  user:    null,     // Firebase User object | null
  loading: true,     // true until onAuthStateChanged fires once
                     // CRITICAL: prevents flash-redirect to /login on refresh
  error:   null,     // string | null — displayed in AuthForm

  // ── Setters (called by App.jsx auth listener) ──────────────
  setUser:    (user)    => set({ user, loading: false }),
  setLoading: (loading) => set({ loading }),

  // ── Actions ────────────────────────────────────────────────
  // Each action:
  //   1. Clears previous error
  //   2. Calls lib/auth.js function (no Firebase SDK here)
  //   3. Sets error on failure (displayed in form)
  //   4. Returns { success, error } so the form can react

  register: async (email, password, name) => {
    set({ error: null })
    try {
      await registerUser(email, password, name)
      return { success: true }
    } catch (err) {
      const msg = getFriendlyError(err.code)
      set({ error: msg })
      return { success: false, error: msg }
    }
  },

  login: async (email, password) => {
    set({ error: null })
    try {
      await loginUser(email, password)
      return { success: true }
    } catch (err) {
      const msg = getFriendlyError(err.code)
      set({ error: msg })
      return { success: false, error: msg }
    }
  },

  loginWithGoogle: async () => {
    set({ error: null })
    try {
      await loginWithGoogle()
      return { success: true }
    } catch (err) {
      // User closed the popup — not a real error, don't show message
      if (err.code === 'auth/popup-closed-by-user') return { success: false }
      const msg = getFriendlyError(err.code)
      set({ error: msg })
      return { success: false, error: msg }
    }
  },

  logout: async () => {
    await logoutUser()
    set({ user: null })
  },

  resetPassword: async (email) => {
    set({ error: null })
    try {
      await resetPassword(email)
      return { success: true }
    } catch (err) {
      const msg = getFriendlyError(err.code)
      set({ error: msg })
      return { success: false, error: msg }
    }
  },

  clearError: () => set({ error: null }),
}))

// ── Firebase Error Code → Human Message ────────────────────
// VIVA POINT: Firebase returns machine codes like "auth/wrong-password".
// Users see these as raw strings without this mapping.
// We translate them into friendly messages.
function getFriendlyError(code) {
  const errors = {
    'auth/user-not-found':        'No account found with this email.',
    'auth/wrong-password':        'Incorrect password. Please try again.',
    'auth/email-already-in-use':  'This email is already registered. Try logging in.',
    'auth/weak-password':         'Password must be at least 6 characters.',
    'auth/invalid-email':         'Please enter a valid email address.',
    'auth/too-many-requests':     'Too many failed attempts. Try again in a few minutes.',
    'auth/network-request-failed':'Network error. Check your internet connection.',
    'auth/invalid-credential':    'Invalid email or password.',
  }
  return errors[code] || 'Something went wrong. Please try again.'
}
