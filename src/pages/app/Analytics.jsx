// src/pages/app/Analytics.jsx
// ── Real analytics from localStorage session data ──
import { useState, useEffect } from 'react'

const LS_SESSIONS = 'focus_sessions'
function load(key, def) { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? def } catch { return def } }

function getWeekDays() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      date:  d.toLocaleDateString('en-GB'),
      isToday: i === 0,
    })
  }
  return days
}

export default function Analytics() {
  const [sessions] = useState(() => load(LS_SESSIONS, []))
  const week = getWeekDays()

  // ── Per-day minutes ────────────────────────────────────────
  const perDay = week.map(d => ({
    ...d,
    mins: sessions.filter(s => s.date === d.date).reduce((a, s) => a + s.mins, 0),
  }))
  const maxMins = Math.max(...perDay.map(d => d.mins), 1)

  // ── Totals ─────────────────────────────────────────────────
  const totalMins  = sessions.reduce((a, s) => a + s.mins, 0)
  const totalHours = (totalMins / 60).toFixed(1)
  const todayMins  = perDay.find(d => d.isToday)?.mins || 0
  const weekMins   = perDay.reduce((a, d) => a + d.mins, 0)

  // ── Streak ────────────────────────────────────────────────
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const date = d.toLocaleDateString('en-GB')
    const hasSession = sessions.some(s => s.date === date)
    if (hasSession) streak++
    else if (i > 0) break
  }

  // ── Per-subject ────────────────────────────────────────────
  const bySubject = {}
  sessions.forEach(s => {
    bySubject[s.subject] = (bySubject[s.subject] || 0) + s.mins
  })
  const subjects = Object.entries(bySubject).sort((a, b) => b[1] - a[1])
  const maxSubMins = Math.max(...subjects.map(s => s[1]), 1)

  // ── Weekly avg ────────────────────────────────────────────
  const activeDays = perDay.filter(d => d.mins > 0).length
  const avgMins = activeDays > 0 ? Math.round(weekMins / activeDays) : 0

  return (
    <div className="page-enter">
      <div className="page-title">Analytics</div>
      <div className="page-sub">Your study progress at a glance.</div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <div className="empty-title">No sessions yet</div>
          <div className="empty-sub">Complete a focus session and your analytics will appear here automatically.</div>
        </div>
      ) : (
        <>
          {/* ── Stats row ── */}
          <div className="stat-row">
            <div className="stat-card">
              <div className="stat-label">Today</div>
              <div className="stat-value">{todayMins}</div>
              <div className="stat-unit">min</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">This week</div>
              <div className="stat-value">{weekMins}</div>
              <div className="stat-unit">min</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total</div>
              <div className="stat-value">{totalHours}</div>
              <div className="stat-unit">hours</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Streak</div>
              <div className="stat-value">{streak}</div>
              <div className="stat-unit">day{streak !== 1 ? 's' : ''}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Daily avg</div>
              <div className="stat-value">{avgMins}</div>
              <div className="stat-unit">min (active days)</div>
            </div>
          </div>

          {/* ── Weekly bar chart ── */}
          <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
            <div className="section-head" style={{ marginTop: 0 }}>Last 7 days</div>
            <div className="bar-chart">
              {perDay.map(d => (
                <div key={d.date} className="bar-col">
                  <div className="bar-mins">{d.mins > 0 ? d.mins : ''}</div>
                  <div
                    className={`bar-fill${d.isToday ? ' today' : ''}`}
                    style={{ height: `${Math.round((d.mins / maxMins) * 110) + 4}px` }}
                    title={`${d.mins} min`}
                  />
                  <div className="bar-day">{d.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Subject breakdown ── */}
          {subjects.length > 0 && (
            <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
              <div className="section-head" style={{ marginTop: 0 }}>By subject</div>
              <div className="subject-row">
                {subjects.map(([name, mins]) => (
                  <div key={name} className="subj-bar-row">
                    <div className="subj-bar-label-row">
                      <span className="subj-bar-label">{name}</span>
                      <span className="subj-bar-val">{mins} min</span>
                    </div>
                    <div className="subj-bar-track">
                      <div className="subj-bar-fill" style={{ width: `${(mins / maxSubMins) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Recent sessions table ── */}
          <div className="card" style={{ padding: '20px' }}>
            <div className="section-head" style={{ marginTop: 0 }}>Recent sessions</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Subject','Topic','Duration','Date','Time'].map(h => (
                      <th key={h} style={{ textAlign:'left', padding:'8px 10px', color:'var(--text-2)', fontWeight:600, fontSize:'0.75rem' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(0, 15).map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding:'10px', color:'var(--text-1)',fontWeight:500 }}>{s.subject}</td>
                      <td style={{ padding:'10px', color:'var(--text-2)' }}>{s.topic}</td>
                      <td style={{ padding:'10px', color:'var(--accent)', fontWeight:600 }}>{s.mins} min</td>
                      <td style={{ padding:'10px', color:'var(--text-2)' }}>{s.date}</td>
                      <td style={{ padding:'10px', color:'var(--text-2)' }}>{s.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
