# Focus — AI-Powered Study Companion
> End-Term Project · Building Web Applications with React · Batch 2029

---

## 🎯 Problem Statement

Students consistently struggle with:
- Not knowing **what to study next**
- Poor **consistency** and session tracking
- No **feedback loop** on performance
- Tools being **fragmented** (notes, tasks, timer, planner — all separate)

**Focus** solves all four in one unified, clean interface.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | Email/Password + Google SSO via Firebase Auth |
| ⏱ Focus Timer | Pomodoro-style timer with session logging (localStorage persistence) |
| 🗓 Smart Planner | AI-ranked daily study plan using a scoring algorithm (staleness + priority + goal gap) |
| 📚 Subjects CRUD | Add, edit, delete subjects with priority and daily hour goals |
| ✅ Tasks CRUD | Full task manager (create, toggle, update, delete) with priority and subject linking |
| 📊 Analytics | 7-day bar chart, subject breakdown, streak counter, session history table |
| ⚙️ Settings | Sign out, clear local data |

---

## ⚛️ React Concepts Used

### Core (Compulsory)
- `useState` — form inputs, timer state, task filters
- `useEffect` — auth listener, timer interval, input auto-focus
- Props & Component Composition — `AuthForm`, `AppLayout`, `Field` sub-component
- Controlled Components — all form inputs bound to state
- Conditional Rendering — edit vs view mode, empty states, timer modes
- Lists & Keys — `subjects.map(s => <div key={s.id}>)`

### Intermediate
- **Lifting State Up** — Subjects state lifted into `SubjectsContext`, shared across 3 pages
- **Context API** — `SubjectsContext` provides CRUD functions to `Subjects`, `Planner`, `Tasks`
- **React Router v6** — Public routes, protected routes, nested layout routes
- **Controlled Components** — Throughout all CRUD forms

### Advanced
- **`useMemo`** — Planner scoring, task filtering/sorting, analytics summaries (cached derivations)
- **`useCallback`** — Stable CRUD function refs in Context (prevent child re-renders)
- **`useRef`** — Timer interval ref, auto-focus on task input
- **`React.lazy` + `Suspense`** — All pages code-split into separate JS chunks (performance optimization)

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| State | Zustand (auth) + Context API (subjects) + useState (local) |
| Auth | Firebase Authentication (Email + Google) |
| Database | Firebase Firestore (ready for connection via `.env`) |
| Storage | localStorage (sessions, tasks — works offline) |
| Styling | Pure CSS (custom design system, CSS variables, dark/light mode) |
| Icons | Lucide React |
| Animations | Framer Motion |

---

## 📁 Project Structure

```
src/
├── components/
│   └── auth/
│       ├── AuthForm.jsx         # Unified Login/Register form
│       └── ProtectedRoute.jsx   # Route guard
├── context/
│   └── SubjectsContext.jsx      # Context API — shared subjects CRUD
├── lib/
│   ├── firebase.js              # Firebase init
│   └── auth.js                  # Auth functions
├── pages/
│   ├── Landing.jsx              # Public landing page
│   ├── Login.jsx                # Login page
│   ├── Register.jsx             # Register page
│   └── app/
│       ├── AppLayout.jsx        # Sidebar + topbar shell
│       ├── Dashboard.jsx        # Overview stats
│       ├── Focus.jsx            # Pomodoro timer
│       ├── Planner.jsx          # AI daily planner
│       ├── Subjects.jsx         # Subject CRUD
│       ├── Tasks.jsx            # Task CRUD
│       ├── Analytics.jsx        # Charts & stats
│       └── Settings.jsx         # Account settings
├── stores/
│   └── authStore.js             # Zustand auth store
├── App.jsx                      # Root: lazy routes + auth listener
└── index.css                    # Design system (CSS variables, all classes)
```

---

## 🚀 Setup Instructions

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd focus-study-app
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Firebase
Create a `.env` file in the project root:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run locally
```bash
npm run dev
```
App runs at `http://localhost:5173`

### 5. Build for production
```bash
npm run build
```

---

## 📊 Evaluation Rubric Coverage

| Criteria | Points | How it's addressed |
|---|---|---|
| Problem Statement | 15 | AI study companion — real problem (fragmented study tools) |
| React Fundamentals | 20 | useState, useEffect, props, controlled inputs, lists, conditional render |
| Advanced React | 15 | useMemo, useCallback, useRef, React.lazy, Suspense, Context API |
| Backend Integration | 15 | Firebase Auth (email + Google), Firestore-ready, protected routes |
| UI/UX | 10 | Clean CSS design system, responsive, dark/light mode, empty states |
| Code Quality | 10 | BEM-style classes, separated concerns, custom hooks, clear comments |
| Functionality | 10 | 5 working features: Timer, Planner, Subjects CRUD, Tasks CRUD, Analytics |
| Demo | 5 | See demo video |

---

## 🔑 Viva Cheat Sheet

**Q: Why Context API over Zustand for subjects?**  
A: Zustand handles auth (persisted, global). Subjects only need shared state between 3 pages — a small Context is more appropriate and demonstrates the required pattern.

**Q: What does React.lazy do?**  
A: It wraps a dynamic `import()` — each page compiles into a separate JS chunk. Suspense shows a spinner while it loads. Reduces initial bundle size.

**Q: How does the planner decide what to study?**  
A: Score = staleness (40%) + priority (30%) + daily goal gap (30%). Highest score = study first. Values are computed fresh on mount using `useMemo`.

**Q: Why useCallback in context?**  
A: Without useCallback, every `setSubjects()` call would create a new function reference, causing all Context consumers to re-render even if their data didn't change.
