// src/components/auth/AuthForm.jsx
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Loader2, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { resetPassword } from '../../lib/auth'

const validate = {
  name:    v => v.trim().length < 2      ? 'At least 2 characters required.' : '',
  email:   v => !/\S+@\S+\.\S+/.test(v) ? 'Enter a valid email.' : '',
  password:v => v.length < 6            ? 'At least 6 characters required.' : '',
  confirm: (v, pw) => v !== pw          ? 'Passwords do not match.' : '',
}

export default function AuthForm({ mode }) {
  const navigate = useNavigate()
  const { login, register, loginWithGoogle, clearError, error: storeErr } = useAuthStore()
  const isLogin = mode === 'login'

  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [e, setE] = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [showCo, setShowCo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [resetOk, setResetOk] = useState(false)

  useEffect(() => {
    clearError()
    setF({ name: '', email: '', password: '', confirm: '' })
    setE({ name: '', email: '', password: '', confirm: '' })
    setResetOk(false)
  }, [mode])

  const change = ev => {
    const { name, value } = ev.target
    setF(p => ({ ...p, [name]: value }))
    if (e[name]) setE(p => ({ ...p, [name]: '' }))
  }
  const blur = ev => {
    const { name, value } = ev.target
    let err = ''
    if (name === 'name'    && !isLogin) err = validate.name(value)
    if (name === 'email')               err = validate.email(value)
    if (name === 'password')            err = validate.password(value)
    if (name === 'confirm' && !isLogin) err = validate.confirm(value, f.password)
    setE(p => ({ ...p, [name]: err }))
  }
  const valid = () => {
    const errs = {
      email: validate.email(f.email),
      password: validate.password(f.password),
      ...(!isLogin && { name: validate.name(f.name), confirm: validate.confirm(f.confirm, f.password) }),
    }
    setE(p => ({ ...p, ...errs }))
    return Object.values(errs).every(x => !x)
  }
  const submit = async ev => {
    ev.preventDefault()
    if (!valid()) return
    setBusy(true)
    const res = isLogin ? await login(f.email, f.password) : await register(f.email, f.password, f.name)
    setBusy(false)
    if (res.success) navigate('/app/dashboard', { replace: true })
  }
  const google = async () => {
    setBusy(true)
    const res = await loginWithGoogle()
    setBusy(false)
    if (res.success) navigate('/app/dashboard', { replace: true })
  }
  const forgot = async () => {
    if (!f.email) { setE(p => ({ ...p, email: 'Enter your email first.' })); return }
    await resetPassword(f.email)
    setResetOk(true)
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-brand">
          <span className="auth-brand-dot" />
          <span className="auth-brand-name">Focus</span>
        </div>

        <div className="auth-title">{isLogin ? 'Welcome back' : 'Create account'}</div>
        <div className="auth-sub">{isLogin ? 'Sign in to continue.' : 'Start tracking your studies.'}</div>

        {/* Google */}
        <button className="btn-google" onClick={google} disabled={busy} type="button">
          <svg width="17" height="17" viewBox="0 0 48 48" fill="none">
            <path d="M47.5 24.6c0-1.6-.1-3.2-.4-4.7H24v8.9h13.2c-.6 3-2.4 5.6-5 7.4v6h8c4.7-4.3 7.3-10.7 7.3-17.6z" fill="#4285F4"/>
            <path d="M24 48c6.5 0 12-2.1 15.9-5.8l-8-6c-2.1 1.4-4.9 2.3-7.9 2.3-6 0-11.2-4.1-13-9.6H2.8v6.2C6.7 42.8 14.8 48 24 48z" fill="#34A853"/>
            <path d="M11 28.9c-.5-1.4-.7-2.9-.7-4.9s.3-3.5.7-4.9V13H2.8A24.1 24.1 0 0 0 0 24c0 3.9.9 7.6 2.8 10.9L11 28.9z" fill="#FBBC04"/>
            <path d="M24 9.5c3.4 0 6.4 1.2 8.8 3.4l6.5-6.5C35.9 2.3 30.5 0 24 0 14.8 0 6.7 5.2 2.8 13L11 19.1c1.7-5.5 6.9-9.6 13-9.6z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider-row">
          <div className="auth-divider-line" />
          <span className="auth-divider-text">or email</span>
          <div className="auth-divider-line" />
        </div>

        <form onSubmit={submit} noValidate>
          {!isLogin && (
            <F id="name" name="name" type="text" label="Full name" placeholder="Your name"
              value={f.name} icon={<User size={14}/>} onChange={change} onBlur={blur} error={e.name} />
          )}
          <F id="email" name="email" type="email" label="Email" placeholder="you@example.com"
            value={f.email} icon={<Mail size={14}/>} onChange={change} onBlur={blur} error={e.email} />
          <F id="password" name="password" type={showPw?'text':'password'} label="Password" placeholder="Min. 6 characters"
            value={f.password} icon={<Lock size={14}/>} onChange={change} onBlur={blur} error={e.password}
            right={<button type="button" className="field-right" onClick={()=>setShowPw(p=>!p)}>{showPw?<EyeOff size={14}/>:<Eye size={14}/>}</button>} />
          {!isLogin && (
            <F id="confirm" name="confirm" type={showCo?'text':'password'} label="Confirm password" placeholder="Repeat password"
              value={f.confirm} icon={<Lock size={14}/>} onChange={change} onBlur={blur} error={e.confirm}
              right={<button type="button" className="field-right" onClick={()=>setShowCo(p=>!p)}>{showCo?<EyeOff size={14}/>:<Eye size={14}/>}</button>} />
          )}

          {isLogin && !resetOk && (
            <button type="button" className="auth-forgot" onClick={forgot}>Forgot password?</button>
          )}
          {resetOk && <p style={{fontSize:'0.78rem',color:'var(--success)',marginBottom:8}}>✓ Reset email sent.</p>}

          {storeErr && (
            <div className="auth-err"><span>!</span><span>{storeErr}</span></div>
          )}

          <button type="submit" className="btn-submit" disabled={busy}>
            {busy ? <Loader2 size={15} className="spin"/> : <>{isLogin ? 'Sign in' : 'Create account'} <ArrowRight size={14}/></>}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "No account? " : 'Have an account? '}
          <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Register' : 'Sign in'}</Link>
        </p>
      </div>
    </div>
  )
}

function F({ id, name, type, label, placeholder, value, icon, onChange, onBlur, error, right }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="field-wrap">
        <span className="field-icon">{icon}</span>
        <input id={id} name={name} type={type} value={value} onChange={onChange} onBlur={onBlur}
          placeholder={placeholder} className={`field-input${error?' err':''}`}
          autoComplete={name==='password'?'current-password':name==='confirm'?'new-password':name} />
        {right}
      </div>
      {error && <div className="field-err">{error}</div>}
    </div>
  )
}
