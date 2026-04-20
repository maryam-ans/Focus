// src/components/auth/ProtectedRoute.jsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'

export default function ProtectedRoute() {
  const user    = useAuthStore(s => s.user)
  const loading = useAuthStore(s => s.loading)

  // Wait for Firebase to restore session — prevents flash redirect
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: 'var(--bg-base)', flexDirection: 'column', gap: 16
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          border: '4px solid var(--border)',
          borderTopColor: 'var(--accent)',
          animation: 'spin 0.75s linear infinite'
        }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Loading Focus...
        </p>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
