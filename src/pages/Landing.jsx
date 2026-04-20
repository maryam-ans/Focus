// src/pages/Landing.jsx
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const FEATURES = [
  { icon: '⏱', title: 'Focus Timer',    desc: 'Pomodoro-style sessions with subject tracking and productivity ratings.', bg: '#ede9ff' },
  { icon: '🗓', title: 'Smart Planner', desc: 'AI-ranked daily plan based on priority, subject gaps, and study history.', bg: '#e6f9f4' },
  { icon: '📊', title: 'Analytics',     desc: 'Weekly chart, subject breakdown, streak tracking — all from one place.', bg: '#fff7e6' },
]

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <span className="brand-dot" /> Focus
        </div>
        <div className="landing-nav-links">
          <Link to="/login" className="btn-ghost">Sign in</Link>
          <Link to="/register" className="btn-accent">Get started</Link>
        </div>
      </nav>

      <main className="landing-hero">
        <div className="landing-tag">⚡ Study smarter</div>

        <h1 className="landing-h1">
          Your personal<br />
          <span>study system.</span>
        </h1>

        <p className="landing-sub">
          Track focus sessions, get a smart daily plan, and see your study data — all in one clean interface.
        </p>

        <div className="landing-btns">
          <Link to="/register" className="btn-primary">
            Create free account <ArrowRight size={16} />
          </Link>
          <Link to="/login" className="btn-outline">
            Sign in
          </Link>
        </div>

        <div className="landing-features">
          {FEATURES.map(f => (
            <div key={f.title} className="l-card">
              <div className="l-card-icon" style={{ background: f.bg }}>{f.icon}</div>
              <div className="l-card-title">{f.title}</div>
              <div className="l-card-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
