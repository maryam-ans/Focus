// src/pages/app/Focus.jsx
// ── Fully working Pomodoro timer with localStorage persistence ──
import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Pause, RotateCcw, Plus, Trash2 } from 'lucide-react'

const MODES = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 }
const MODE_LABELS = { focus: 'Focus', short: 'Short Break', long: 'Long Break' }
const LS_KEY = 'focus_sessions'
const LS_TIMER = 'focus_timer'

function loadSessions() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') } catch { return [] }
}
function saveSessions(s) { localStorage.setItem(LS_KEY, JSON.stringify(s)) }
function loadTimer() {
  try { return JSON.parse(localStorage.getItem(LS_TIMER) || 'null') } catch { return null }
}

function fmt(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0')
  const sc = (s % 60).toString().padStart(2, '0')
  return `${m}:${sc}`
}

export default function Focus() {
  const [mode, setMode]       = useState('focus')
  const [timeLeft, setTL]     = useState(MODES.focus)
  const [running, setRunning] = useState(false)
  const [subject, setSubject] = useState('')
  const [topic, setTopic]     = useState('')
  const [sessions, setSessions] = useState(loadSessions)
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef(null)
  const startRef    = useRef(null)

  // Restore running timer across page refreshes
  useEffect(() => {
    const saved = loadTimer()
    if (saved && saved.running) {
      const diff = Math.floor((Date.now() - saved.startedAt) / 1000)
      const remaining = Math.max(0, saved.timeLeft - diff)
      setMode(saved.mode)
      setTL(remaining)
      setElapsed(saved.elapsed + diff)
      setSubject(saved.subject || '')
      setTopic(saved.topic || '')
      if (remaining > 0) {
        setRunning(true)
        startRef.current = Date.now() - (saved.elapsed + diff) * 1000
      }
    }
  }, [])

  // Interval tick
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTL(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            localStorage.removeItem(LS_TIMER)
            // Auto-log when timer completes
            setElapsed(e => { logSession(MODES[mode], e); return 0 })
            return 0
          }
          return prev - 1
        })
        setElapsed(e => e + 1)
      }, 1000)

      // Persist timer state
      localStorage.setItem(LS_TIMER, JSON.stringify({
        running: true, mode, timeLeft, elapsed,
        startedAt: Date.now(), subject, topic,
      }))
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const logSession = useCallback((duration, elapsedSec) => {
    const mins = Math.round((elapsedSec || elapsed) / 60)
    if (mins < 1) return
    const s = {
      id: Date.now(),
      subject: subject || 'General',
      topic:   topic   || '—',
      mins,
      date: new Date().toLocaleDateString('en-GB'),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    }
    setSessions(prev => {
      const next = [s, ...prev].slice(0, 50)
      saveSessions(next)
      return next
    })
    localStorage.removeItem(LS_TIMER)
  }, [subject, topic, elapsed])

  const pause = () => { setRunning(false); localStorage.removeItem(LS_TIMER) }
  const play  = () => { setRunning(true) }

  const reset = () => {
    setRunning(false)
    setTL(MODES[mode])
    setElapsed(0)
    localStorage.removeItem(LS_TIMER)
  }

  const switchMode = m => {
    setRunning(false)
    setMode(m)
    setTL(MODES[m])
    setElapsed(0)
    localStorage.removeItem(LS_TIMER)
  }

  const deleteSession = id => setSessions(prev => { const n = prev.filter(s => s.id !== id); saveSessions(n); return n })

  const total = MODES[mode]
  const pct   = (timeLeft / total)
  const circ  = 2 * Math.PI * 88  // radius 88
  const dash  = circ * pct

  const todayMins = sessions
    .filter(s => s.date === new Date().toLocaleDateString('en-GB'))
    .reduce((a, s) => a + s.mins, 0)

  return (
    <div className="page-enter">
      <div className="page-title">Focus Timer</div>
      <div className="page-sub">Start a session, stay on track.</div>

      {/* ── Today stat ── */}
      <div className="stat-row" style={{ maxWidth: 480 }}>
        <div className="stat-card">
          <div className="stat-label">Today</div>
          <div className="stat-value">{todayMins}</div>
          <div className="stat-unit">minutes studied</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sessions</div>
          <div className="stat-value">{sessions.filter(s => s.date === new Date().toLocaleDateString('en-GB')).length}</div>
          <div className="stat-unit">completed today</div>
        </div>
      </div>

      <div className="timer-wrap">
        {/* Mode tabs */}
        <div style={{ display:'flex', gap:6, marginBottom:16 }}>
          {Object.entries(MODE_LABELS).map(([k, v]) => (
            <button key={k} onClick={() => switchMode(k)}
              className={`btn-sm${mode === k ? '' : ' secondary'}`}>
              {v}
            </button>
          ))}
        </div>

        {/* Subject / Topic inputs */}
        <div className="timer-form">
          <input className="select-input" placeholder="Subject (e.g. Maths)"
            value={subject} onChange={e => setSubject(e.target.value)} />
          <input className="select-input" placeholder="Topic (e.g. Chapter 3 — optional)"
            value={topic} onChange={e => setTopic(e.target.value)} />
        </div>

        {/* Circle timer */}
        <div className="timer-circle-wrap">
          <div className="timer-circle">
            <svg style={{ position:'absolute', top:-3, left:-3 }} width={226} height={226}>
              <circle cx={113} cy={113} r={88} fill="none" stroke="var(--border)" strokeWidth={3} />
              <circle cx={113} cy={113} r={88} className="timer-ring"
                strokeDasharray={circ} strokeDashoffset={circ - dash}
                style={{ strokeDasharray:circ, strokeDashoffset: circ - dash }} />
            </svg>
            <div className="timer-time">{fmt(timeLeft)}</div>
            <div className="timer-mode">{MODE_LABELS[mode]}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="timer-controls">
          {running
            ? <button className="btn-icon primary" onClick={pause}><Pause size={16}/> Pause</button>
            : <button className="btn-icon primary" onClick={play}><Play size={16}/> {elapsed > 0 ? 'Resume' : 'Start'}</button>
          }
          <button className="btn-icon" onClick={reset}><RotateCcw size={15}/> Reset</button>
          {elapsed > 0 && !running && (
            <button className="btn-icon" onClick={() => { logSession(0, elapsed); setElapsed(0); setTL(MODES[mode]) }}
              style={{ color: 'var(--success)', borderColor:'var(--success)' }}>
              <Plus size={15}/> Log
            </button>
          )}
        </div>

        {/* Session log */}
        {sessions.length > 0 && (
          <>
            <div className="section-head">Recent sessions</div>
            <div className="sessions-list">
              {sessions.slice(0, 8).map(s => (
                <div key={s.id} className="session-item">
                  <div className="session-item-left">
                    <div className="session-subject">{s.subject}</div>
                    <div className="session-topic">{s.topic} · {s.date} {s.time}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div className="session-time">{s.mins} min</div>
                    <button onClick={() => deleteSession(s.id)}
                      style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-3)', display:'flex' }}>
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
