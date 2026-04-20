// src/pages/app/Tasks.jsx
// ── Full CRUD task manager with filtering ──────────────────────
//
// REACT CONCEPTS:
//   - useState: tasks list, form, filter, edit
//   - Controlled Components: title, notes, priority, subject, dueDate
//   - Lists & Keys: tasks.map(t => <div key={t.id}>)
//   - Conditional Rendering: completed tasks, empty state, edit vs view
//   - useMemo (via inline derived data): filtered/sorted tasks list
//   - useRef: auto-focus input on add-form mount
//
// VIVA: "Tasks page demonstrates a complete data lifecycle —
//        from user input through state updates to localStorage persistence.
//        Filter and sort are derived state — they don't need their own storage."

import { useState, useMemo, useRef, useEffect } from 'react'
import { Plus, Trash2, Check, Circle, Pencil, X, ChevronDown } from 'lucide-react'
import { useSubjects } from '../../context/SubjectsContext'

const LS_KEY = 'focus_tasks'
function loadTasks() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') } catch { return [] } }
function saveTasks(t) { localStorage.setItem(LS_KEY, JSON.stringify(t)) }

const PRIORITIES = ['high', 'medium', 'low']
const FILTERS    = ['all', 'active', 'completed']

export default function Tasks() {
  const { subjects } = useSubjects()

  // ── State ────────────────────────────────────────────────
  const [tasks, setTasks]     = useState(loadTasks)
  const [filter, setFilter]   = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId]   = useState(null)

  // Form fields (controlled inputs)
  const [title,    setTitle]   = useState('')
  const [notes,    setNotes]   = useState('')
  const [priority, setPri]     = useState('medium')
  const [subject,  setSubject] = useState('')
  const [dueDate,  setDue]     = useState('')

  // ── useRef: auto-focus title input when form opens ────────
  // VIVA: "useRef gives us a direct DOM reference without triggering a re-render.
  //        We use it here to focus the input imperatively after state change."
  const titleRef = useRef(null)
  useEffect(() => {
    if (showForm && titleRef.current) titleRef.current.focus()
  }, [showForm])

  // ── useMemo: filter + sort tasks without recomputing on every render ─
  const visible = useMemo(() => {
    let list = [...tasks]
    if (filter === 'active')    list = list.filter(t => !t.done)
    if (filter === 'completed') list = list.filter(t => t.done)
    const order = { high: 0, medium: 1, low: 2 }
    list.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1  // incomplete first
      return order[a.priority] - order[b.priority]
    })
    return list
  }, [tasks, filter])

  const counts = useMemo(() => ({
    all:       tasks.length,
    active:    tasks.filter(t => !t.done).length,
    completed: tasks.filter(t => t.done).length,
  }), [tasks])

  // ── Helpers ───────────────────────────────────────────────
  const persist = next => { setTasks(next); saveTasks(next) }

  const resetForm = () => {
    setTitle(''); setNotes(''); setPri('medium'); setSubject(''); setDue('')
    setEditId(null); setShowForm(false)
  }

  // ── CREATE ────────────────────────────────────────────────
  const addTask = () => {
    if (!title.trim()) return
    const t = {
      id: Date.now(), title: title.trim(), notes, priority,
      subject, dueDate, done: false,
      createdAt: new Date().toLocaleDateString('en-GB'),
    }
    persist([t, ...tasks])
    resetForm()
  }

  // ── TOGGLE done ───────────────────────────────────────────
  const toggleDone = id => persist(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t))

  // ── UPDATE ────────────────────────────────────────────────
  const startEdit = t => {
    setEditId(t.id)
    setTitle(t.title); setNotes(t.notes || ''); setPri(t.priority)
    setSubject(t.subject || ''); setDue(t.dueDate || '')
    setShowForm(true)
  }
  const saveEdit = () => {
    persist(tasks.map(t => t.id === editId
      ? { ...t, title: title.trim(), notes, priority, subject, dueDate }
      : t))
    resetForm()
  }

  // ── DELETE ────────────────────────────────────────────────
  const deleteTask = id => persist(tasks.filter(t => t.id !== id))
  const clearDone  = ()  => persist(tasks.filter(t => !t.done))

  const badgeCls = p => p === 'high' ? 'plan-badge badge-high' : p === 'medium' ? 'plan-badge badge-med' : 'plan-badge badge-low'

  return (
    <div className="page-enter">
      <div className="page-title">Tasks</div>
      <div className="page-sub">Manage your to-do items for each subject.</div>

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} className={`btn-sm${filter === f ? '' : ' secondary'}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {counts.completed > 0 && (
            <button className="btn-sm danger-outline" onClick={clearDone}>Clear done</button>
          )}
          <button className="btn-sm" onClick={() => { resetForm(); setShowForm(p => !p) }}
            style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Plus size={14} /> Add task
          </button>
        </div>
      </div>

      {/* ── CREATE / EDIT form (Controlled Inputs) ── */}
      {showForm && (
        <div className="card" style={{ padding: 16, marginBottom: 16, animation: 'fadeUp 0.2s ease' }}>
          <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 12 }}>
            {editId ? 'Edit task' : 'New task'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input ref={titleRef} className="add-input" placeholder="Task title *"
              value={title} onChange={e => setTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (editId ? saveEdit() : addTask())} />
            <input className="add-input" placeholder="Notes (optional)"
              value={notes} onChange={e => setNotes(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select className="select-input" value={priority} onChange={e => setPri(e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)} priority</option>)}
              </select>
              <select className="select-input" value={subject} onChange={e => setSubject(e.target.value)}>
                <option value="">No subject</option>
                {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
              <input type="date" className="select-input" value={dueDate} onChange={e => setDue(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-sm" onClick={editId ? saveEdit : addTask}>
                {editId ? 'Save changes' : 'Add task'}
              </button>
              <button className="btn-sm secondary" onClick={resetForm}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── READ: tasks list ── */}
      {visible.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <div className="empty-title">
            {filter === 'completed' ? 'No completed tasks yet' :
             filter === 'active'    ? 'No active tasks — all done!' :
             'No tasks yet'}
          </div>
          <div className="empty-sub">Add a task above to start managing your workload.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {visible.map(t => (
            <div key={t.id} className="card" style={{
              padding: '12px 14px',
              opacity: t.done ? 0.6 : 1,
              transition: 'opacity 0.2s',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                {/* Toggle done */}
                <button onClick={() => toggleDone(t.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.done ? 'var(--success)' : 'var(--border)', display: 'flex', flexShrink: 0, marginTop: 2 }}>
                  {t.done ? <Check size={18} /> : <Circle size={18} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)',
                    textDecoration: t.done ? 'line-through' : 'none',
                  }}>{t.title}</div>

                  {/* Meta row */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 5, alignItems: 'center' }}>
                    <span className={badgeCls(t.priority)}>{t.priority}</span>
                    {t.subject  && <span className="chip">📚 {t.subject}</span>}
                    {t.dueDate  && <span className="chip">📅 {t.dueDate}</span>}
                    {t.notes    && <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{t.notes}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button onClick={() => startEdit(t)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: 4 }}>
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => deleteTask(t.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', display: 'flex', padding: 4 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
