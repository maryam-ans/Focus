// src/pages/app/Subjects.jsx
// ── Full CRUD for subjects — Create, Read, Update, Delete ──
//
// REACT CONCEPTS DEMONSTRATED:
//   - useState: form inputs, edit mode
//   - useEffect: not needed here (data from context)
//   - Controlled Components: all inputs bound to state
//   - Lists & Keys: subjects.map with key={s.id}
//   - Conditional Rendering: edit form vs display row
//   - Context API: useSubjects() from SubjectsContext
//   - useCallback: from context (stable CRUD refs)
//
// VIVA: "This page demonstrates the full CRUD lifecycle.
//        Create → add(), Read → subjects[], Update → update(), Delete → remove()."

import { useState } from 'react'
import { Plus, Pencil, Trash2, Check, X, BookOpen } from 'lucide-react'
import { useSubjects } from '../../context/SubjectsContext'

const PRIORITIES = ['high', 'medium', 'low']
const GOALS      = [0.5, 1, 1.5, 2, 2.5, 3]

export default function Subjects() {
  const { subjects, add, remove, update } = useSubjects()

  // ── Create form state ─────────────────────────────────────
  const [name, setName]       = useState('')
  const [pri, setPri]         = useState('medium')
  const [goal, setGoal]       = useState(1)

  // ── Edit state ────────────────────────────────────────────
  const [editId,   setEditId]   = useState(null)
  const [editName, setEditName] = useState('')
  const [editPri,  setEditPri]  = useState('medium')
  const [editGoal, setEditGoal] = useState(1)

  // ── CREATE ────────────────────────────────────────────────
  const handleAdd = () => {
    if (!name.trim()) return
    add(name, pri, goal)
    setName(''); setPri('medium'); setGoal(1)
  }

  // ── UPDATE: start edit ────────────────────────────────────
  const startEdit = s => {
    setEditId(s.id)
    setEditName(s.name)
    setEditPri(s.priority)
    setEditGoal(s.dailyGoal)
  }

  const saveEdit = () => {
    if (!editName.trim()) return
    update(editId, { name: editName.trim(), priority: editPri, dailyGoal: Number(editGoal) })
    setEditId(null)
  }

  const cancelEdit = () => setEditId(null)

  const badgeCls = p => p === 'high' ? 'plan-badge badge-high' : p === 'medium' ? 'plan-badge badge-med' : 'plan-badge badge-low'

  return (
    <div className="page-enter">
      <div className="page-title">Subjects</div>
      <div className="page-sub">Manage the subjects you are studying.</div>

      {/* ── CREATE form (Controlled Inputs) ── */}
      <div className="section-head">Add subject</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
        <input
          className="add-input" style={{ minWidth: 180 }}
          placeholder="Subject name (e.g. Data Structures)"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <select className="select-input" value={pri} onChange={e => setPri(e.target.value)}>
          {PRIORITIES.map(p => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)} priority</option>
          ))}
        </select>
        <select className="select-input" value={goal} onChange={e => setGoal(e.target.value)}>
          {GOALS.map(h => <option key={h} value={h}>{h}h / day goal</option>)}
        </select>
        <button className="btn-sm" onClick={handleAdd} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <Plus size={14} /> Add
        </button>
      </div>

      {/* ── READ list ── */}
      {subjects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><BookOpen size={36} style={{ opacity: 0.3 }} /></div>
          <div className="empty-title">No subjects yet</div>
          <div className="empty-sub">Add a subject above to start tracking your study progress.</div>
        </div>
      ) : (
        <>
          <div className="section-head">{subjects.length} subject{subjects.length !== 1 ? 's' : ''}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {subjects.map(s => (
              <div key={s.id} className="card" style={{ padding: '14px 16px' }}>

                {/* ── UPDATE: inline edit form ── */}
                {editId === s.id ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <input
                      className="add-input" style={{ minWidth: 160, flex: 1 }}
                      value={editName} onChange={e => setEditName(e.target.value)}
                      autoFocus
                    />
                    <select className="select-input" value={editPri} onChange={e => setEditPri(e.target.value)}>
                      {PRIORITIES.map(p => (
                        <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                      ))}
                    </select>
                    <select className="select-input" value={editGoal} onChange={e => setEditGoal(e.target.value)}>
                      {GOALS.map(h => <option key={h} value={h}>{h}h</option>)}
                    </select>
                    <button className="btn-sm" onClick={saveEdit} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Check size={13} /> Save
                    </button>
                    <button className="btn-sm secondary" onClick={cancelEdit} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <X size={13} /> Cancel
                    </button>
                  </div>
                ) : (
                  /* ── Normal display row ── */
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)' }}>
                        {s.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 3 }}>
                        Goal: {s.dailyGoal}h / day · Added {s.addedOn}
                      </div>
                    </div>
                    <span className={badgeCls(s.priority)}>{s.priority}</span>
                    <button
                      onClick={() => startEdit(s)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: 4 }}>
                      <Pencil size={14} />
                    </button>
                    {/* ── DELETE ── */}
                    <button
                      onClick={() => remove(s.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', display: 'flex', padding: 4 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
