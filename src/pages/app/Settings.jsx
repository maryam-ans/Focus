// src/pages/app/Settings.jsx
import { useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useNavigate } from 'react-router-dom'
import { LogOut, Trash2 } from 'lucide-react'

export default function Settings() {
  const { user, logout } = useAuthStore()
  const navigate         = useNavigate()
  const [confirmed, setConfirmed] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const clearAllData = () => {
    if (!confirmed) { setConfirmed(true); return }
    ['focus_sessions', 'focus_subjects', 'focus_tasks', 'focus_timer'].forEach(k =>
      localStorage.removeItem(k)
    )
    setConfirmed(false)
    alert('All local data cleared.')
  }

  return (
    <div className="page-enter" style={{ maxWidth: 480 }}>
      <div className="page-title">Settings</div>
      <div className="page-sub">Account and data management.</div>

      {/* Account info */}
      <div className="section-head">Account</div>
      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)', marginBottom: 4 }}>
          {user?.displayName || 'Student'}
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 14 }}>
          {user?.email}
        </div>
        <button className="btn-sm secondary" onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <LogOut size={14} /> Sign out
        </button>
      </div>

      {/* Data */}
      <div className="section-head">Data</div>
      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 12 }}>
          Clear all locally stored sessions, subjects, and tasks. This cannot be undone.
        </div>
        <button className="btn-sm danger-outline" onClick={clearAllData}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Trash2 size={14} />
          {confirmed ? 'Click again to confirm' : 'Clear all local data'}
        </button>
      </div>
    </div>
  )
}
