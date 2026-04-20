// src/pages/app/Dashboard.jsx
import { useAuthStore } from '../../stores/authStore'
import { useNavigate } from 'react-router-dom'
import { Timer, Flame, BookOpen, ArrowRight } from 'lucide-react'

const LS_SESSIONS  = 'focus_sessions'
const LS_SUBJECTS  = 'focus_subjects'

function load(key, def) { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? def } catch { return def } }

export default function Dashboard() {
  const user     = useAuthStore(s => s.user)
  const navigate = useNavigate()
  const sessions = load(LS_SESSIONS, [])
  const subjects = load(LS_SUBJECTS, [])

  const today    = new Date().toLocaleDateString('en-GB')
  const todayMin = sessions.filter(s => s.date === today).reduce((a, s) => a + s.mins, 0)

  // streak
  let streak = 0
  for (let i = 0; i < 60; i++) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const dt = d.toLocaleDateString('en-GB')
    if (sessions.some(s => s.date === dt)) streak++
    else if (i > 0) break
  }

  const recent = sessions.slice(0, 5)
  const name   = user?.displayName?.split(' ')[0] || 'there'

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="page-enter">
      <div className="page-title">{greeting()}, {name} 👋</div>
      <div className="page-sub">Here's your study overview.</div>

      {/* Stat cards */}
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">Today</div>
          <div className="stat-value">{todayMin}</div>
          <div className="stat-unit">min studied</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Streak</div>
          <div className="stat-value">{streak}</div>
          <div className="stat-unit">day{streak !== 1 ? 's' : ''}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Subjects</div>
          <div className="stat-value">{subjects.length}</div>
          <div className="stat-unit">added</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">All time</div>
          <div className="stat-value">{(sessions.reduce((a,s)=>a+s.mins,0)/60).toFixed(1)}</div>
          <div className="stat-unit">hours</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="section-head">Quick actions</div>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:24 }}>
        {[
          { label:'Start a session', to:'/app/focus', icon: Timer },
          { label:'View planner',    to:'/app/planner', icon: BookOpen },
          { label:'Analytics',       to:'/app/analytics', icon: ArrowRight },
        ].map(({ label, to, icon: Icon }) => (
          <button key={to} className="btn-sm secondary" onClick={() => navigate(to)}
            style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Icon size={14}/> {label}
          </button>
        ))}
      </div>

      {/* Recent sessions */}
      {recent.length > 0 ? (
        <>
          <div className="section-head">Recent sessions</div>
          <div className="sessions-list">
            {recent.map(s => (
              <div key={s.id} className="session-item">
                <div className="session-item-left">
                  <div className="session-subject">{s.subject}</div>
                  <div className="session-topic">{s.topic} · {s.date}</div>
                </div>
                <div className="session-time">{s.mins} min</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">⏱</div>
          <div className="empty-title">No sessions yet</div>
          <div className="empty-sub">Start a focus session to see your dashboard come to life.</div>
          <button className="btn-sm" style={{ marginTop:12 }} onClick={() => navigate('/app/focus')}>
            Start first session
          </button>
        </div>
      )}
    </div>
  )
}
