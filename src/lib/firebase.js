// src/lib/firebase.js
// ─────────────────────────────────────────────────────────────
// PURPOSE: Single Firebase initialization file.
// RULE: All other files import from here — NEVER call
//       initializeApp() more than once or Firebase will throw.
// ─────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// All values loaded from .env — never hard-code credentials
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

// initializeApp connects our React app to the Firebase project
const app = initializeApp(firebaseConfig)

// auth  → handles login / register / logout / session persistence
// db    → Firestore NoSQL database
// googleProvider → config object for Google SSO popup
export const auth           = getAuth(app)
export const db             = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
