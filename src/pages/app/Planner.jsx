// src/pages/app/Planner.jsx
// ── Smart daily planner — rule-based ranking using Context + localStorage ──
//
// REACT CONCEPTS:
//   - Context API: useSubjects() — subjects shared across Planner + Subjects page
//   - useMemo: plan is recomputed only when subjects/sessions change
//   - Lifting state up: subjects state lives in SubjectsContext (parent), this
//     component only reads it — no local copy needed
//
// VIVA: "The subjects list is 'lifted up' into SubjectsContext so that Planner
//        and Subjects pages always read from the same source of truth."

import { useMemo } from 'react'
import { useSubjects } from '../../context/SubjectsContext'
import { RefreshCw } from 'lucide-react'

const LS_SESSIONS = 'focus_sessions'
function loadSessions() { try { return JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]') } catch { return [] } }

function daysSince(dateStr) {
  if (!dateStr) return 99
  const d = new Date(dateStr.split('/').reverse().join('-'))
  return Math.floor((Date.now() - d.getTime()) / 86400000)
}

// ── Scoring algorithm (rule-based "AI" planner) ───────────────
// Higher score = study this first
// Factors: staleness (40%) + priority (30%) + daily goal gap (30%)
function score(sub, sessions) {
  const subSessions = sessions.filter(s => s.subject.toLowerCase() === sub.name.toLowerCase())
  const lastDate    = subSessions[0]?.date || null
  const days        = daysSince(lastDate)
  const staleness   = Math.min(days / 7, 1) * 40

  const priorityScore = { high: 30, medium: 20, low: 10 }[sub.priority] ?? 20

  const todayMins = subSessions
    .filter(s => s.date === new Date().toLocaleDateString('en-GB'))
    .reduce((a, s) => a + s.mins, 0)
  const goalGap   = Math.max(sub.dailyGoal * 60 - todayMins, 0)
  const shortfall = Math.min(goalGap / 60, 1) * 30

  return staleness + priorityScore + shortfall
}

function getWhy(sub, sessions) {
  const subSessions = sessions.filter(s => s.subject.toLowerCase() === sub.name.toLowerCase())
  const days = daysSince(subSessions[0]?.date || null)
  if (days === 99)  return 'Never studied — start today!'
  if (days >= 3)    return `Not studied for ${days} days`
  if (sub.priority === 'high') return 'High priority subject'
  return 'Keep the momentum going'
}

export default function Planner() {
  const { subjects } = useSubjects()

  // ── useMemo: plan is derived state, recomputed only when inputs change ──
  const plan = useMemo(() => {
    const sessions = loadSessions()
    return subjects
      .map(s => ({ ...s, _score: score(s, sessions), _why: getWhy(s, sessions) }))
      .sort((a, b) => b._score - a._score)
  }, [subjects])

  const sessions = loadSessions()
  const todayMins = sessions
    .filter(s => s.date === new Date().toLocaleDateString('en-GB'))
    .reduce((a, s) => a + s.mins, 0)

  const badgeClass = p =>
    p === 'high' ? 'plan-badge badge-high' : p === 'medium' ? 'plan-badge badge-med' : 'plan-badge badge-low'

  return (
    <div className="page-enter">
      <div className="page-title">Daily Planner</div>
      <div className="page-sub">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </div>

      {/* Stats */}
      <div className="stat-row" style={{ maxWidth: 400, marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">Studied today</div>
          <div className="stat-value">{todayMins}</div>
          <div className="stat-unit">minutes</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Subjects</div>
          <div className="stat-value">{subjects.length}</div>
          <div className="stat-unit">total</div>
        </div>
      </div>

      <div className="section-head" style={{ marginTop: 0 }}>
        Today's plan — ranked by AI score
      </div>

      {subjects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <div className="empty-title">No subjects added</div>
          <div className="empty-sub">
            Go to <strong>Subjects</strong> to add your subjects. The planner will rank them for you every day.
          </div>
        </div>
      ) : (
        <div className="plan-grid">
          {plan.map((s, i) => {
            const subSessions = sessions.filter(x => x.subject.toLowerCase() === s.name.toLowerCase())
            const lastDate    = subSessions[0]?.date || null
            return (
              <div key={s.id} className="plan-item">
                <div className="plan-rank">{i + 1}</div>
                <div className="plan-info">
                  <div className="plan-subject">{s.name}</div>
                  <div className="plan-topic">
                    Goal: {s.dailyGoal}h/day · {lastDate ? `Last studied: ${lastDate}` : 'Never studied'}
                  </div>
                  <div className="plan-why">{s._why}</div>
                </div>
                <span className={badgeClass(s.priority)}>{s.priority}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
