// src/pages/app/AppLayout.jsx
import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Calendar, Timer, BookOpen, CheckSquare, BarChart3, Settings, LogOut, Menu, X } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

const NAV = [
  { to: '/app/dashboard', Icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/app/planner',   Icon: Calendar,        label: 'Planner'   },
  { to: '/app/focus',     Icon: Timer,           label: 'Focus'     },
  { to: '/app/subjects',  Icon: BookOpen,        label: 'Subjects'  },
  { to: '/app/tasks',     Icon: CheckSquare,     label: 'Tasks'     },
  { to: '/app/analytics', Icon: BarChart3,       label: 'Analytics' },
  { to: '/app/settings',  Icon: Settings,        label: 'Settings'  },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const pageTitle = NAV.find(n => location.pathname.startsWith(n.to))?.label || 'Focus'

  return (
    <div className="app-shell">
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-head">
          <div className="sidebar-brand">
            <span className="brand-dot" /> Focus
          </div>
          <button className="sidebar-close" onClick={() => setOpen(false)}><X size={16} /></button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <button className="nav-item nav-logout" onClick={async () => { await logout(); navigate('/login', { replace: true }) }}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button className="hamburger" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <span className="topbar-title">{pageTitle}</span>
          <div className="topbar-right">
            <div className="avatar">
              {(user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
            </div>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
