// src/App.jsx
// ── Root component: Auth listener + Routing + Lazy loading
//
// ADVANCED REACT PATTERN:
//   React.lazy() + Suspense — code-split every page into separate JS chunks.
//   The browser only downloads the Login chunk when the user navigates to /login.
//   This reduces the initial bundle size and speeds up first load.
//
// VIVA: Why lazy loading?
//   "Each route is a separate dynamic import. React.lazy combines with Suspense
//    to show a fallback UI while the chunk loads. This is standard performance
//    optimization for SPAs."

import { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { subscribeToAuth } from './lib/auth'
import { useAuthStore } from './stores/authStore'
import { SubjectsProvider } from './context/SubjectsContext'
import ProtectedRoute from './components/auth/ProtectedRoute'

// ── Lazy-loaded public pages ──────────────────────────────────
const Landing  = lazy(() => import('./pages/Landing'))
const Login    = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))

// ── Lazy-loaded protected pages ───────────────────────────────
const AppLayout  = lazy(() => import('./pages/app/AppLayout'))
const Dashboard  = lazy(() => import('./pages/app/Dashboard'))
const Planner    = lazy(() => import('./pages/app/Planner'))
const Focus      = lazy(() => import('./pages/app/Focus'))
const Subjects   = lazy(() => import('./pages/app/Subjects'))
const Tasks      = lazy(() => import('./pages/app/Tasks'))
const Analytics  = lazy(() => import('./pages/app/Analytics'))
const Settings   = lazy(() => import('./pages/app/Settings'))

// ── Page-level loading fallback ───────────────────────────────
function PageLoader() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: 'var(--bg)',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        border: '3px solid var(--border)',
        borderTopColor: 'var(--accent)',
        animation: 'spin 0.7s linear infinite',
      }} />
    </div>
  )
}

export default function App() {
  const { setUser } = useAuthStore()

  // ── Auth state listener (useEffect + cleanup)
  // VIVA: "subscribeToAuth returns the Firebase unsubscribe function.
  //        We return it from useEffect so React calls it on unmount —
  //        preventing memory leaks from stale listeners."
  useEffect(() => {
    const unsub = subscribeToAuth(user => setUser(user))
    return unsub
  }, [setUser])

  return (
    // SubjectsProvider wraps all routes so Planner and Subjects share state
    // via Context API — satisfying "Context API (global state)" requirement
    <SubjectsProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public ── */}
          <Route path="/"         element={<Landing />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Protected ── */}
          <Route path="/app" element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="planner"   element={<Planner />} />
              <Route path="focus"     element={<Focus />} />
              <Route path="subjects"  element={<Subjects />} />
              <Route path="tasks"     element={<Tasks />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings"  element={<Settings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </SubjectsProvider>
  )
}
