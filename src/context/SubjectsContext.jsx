// src/context/SubjectsContext.jsx
// ── Shared Context for subjects data ──────────────────────────
//
// WHY CONTEXT?
//   Both the Planner page and the Subjects page need the same subjects list.
//   Instead of passing props down through multiple components (prop drilling),
//   we place the state in a context provider at the app root.
//
// VIVA:
//   "SubjectsContext uses the Context API to provide CRUD operations for
//    subjects to any component in the tree. This avoids prop drilling and
//    demonstrates the Context API global state requirement."

import { createContext, useContext, useState, useCallback, useMemo } from 'react'

const LS_KEY = 'focus_subjects'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') }
  catch { return [] }
}
function persist(data) { localStorage.setItem(LS_KEY, JSON.stringify(data)) }

const SubjectsContext = createContext(null)

export function SubjectsProvider({ children }) {
  const [subjects, setSubjects] = useState(load)

  // ── useCallback: memoised CRUD functions
  // VIVA: "useCallback ensures the function reference stays stable between renders,
  //        preventing unnecessary re-renders in child components that receive these
  //        functions as props."

  const add = useCallback((name, priority = 'medium', dailyGoal = 1) => {
    const entry = {
      id: Date.now(),
      name: name.trim(),
      priority,
      dailyGoal: Number(dailyGoal),
      addedOn: new Date().toLocaleDateString('en-GB'),
    }
    setSubjects(prev => {
      const next = [...prev, entry]
      persist(next)
      return next
    })
  }, [])

  const remove = useCallback(id => {
    setSubjects(prev => {
      const next = prev.filter(s => s.id !== id)
      persist(next)
      return next
    })
  }, [])

  const update = useCallback((id, changes) => {
    setSubjects(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...changes } : s)
      persist(next)
      return next
    })
  }, [])

  // ── useMemo: derive sorted list without re-computing every render
  // VIVA: "useMemo caches the sorted subjects array. It only recomputes when
  //        the subjects array changes — not on every parent re-render."
  const sorted = useMemo(() =>
    [...subjects].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 }
      return order[a.priority] - order[b.priority]
    }),
    [subjects]
  )

  const value = useMemo(() => ({
    subjects, sorted, add, remove, update,
  }), [subjects, sorted, add, remove, update])

  return (
    <SubjectsContext.Provider value={value}>
      {children}
    </SubjectsContext.Provider>
  )
}

// Custom hook for consuming the context
export function useSubjects() {
  const ctx = useContext(SubjectsContext)
  if (!ctx) throw new Error('useSubjects must be used within SubjectsProvider')
  return ctx
}
