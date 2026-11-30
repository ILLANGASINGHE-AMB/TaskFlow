import { useState } from 'react'
import { Check, LockKeyhole, Mail, User, ArrowRight } from 'lucide-react'
import { api } from './api'
import './Auth.css'

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = mode === 'login'
        ? await api.login({
            email: form.email,
            password: form.password
          })
        : await api.register(form)

      onLogin(result.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login')
    setError('')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <Check size={22} strokeWidth={3} />
          </div>
          <span>taskflow<span>.</span></span>
        </div>

        <div className="auth-heading">
          <h1>
            {mode === 'login' ? 'Welcome back.' : 'Create your account.'}
          </h1>
          <p>
            {mode === 'login'
              ? 'Sign in to continue to your workspace.'
              : 'Start organising your work with TaskFlow.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <label>
              Full name
              <div className="auth-input">
                <User size={18} />
                <input
                  required
                  minLength="2"
                  maxLength="120"
                  placeholder="Your name"
                  value={form.full_name}
                  onChange={e => setForm({
                    ...form,
                    full_name: e.target.value
                  })}
                />
              </div>
            </label>
          )}

          <label>
            Email address
            <div className="auth-input">
              <Mail size={18} />
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({
                  ...form,
                  email: e.target.value
                })}
              />
            </div>
          </label>

          <label>
            Password
            <div className="auth-input">
              <LockKeyhole size={18} />
              <input
                required
                type="password"
                minLength="8"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({
                  ...form,
                  password: e.target.value
                })}
              />
            </div>
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login' ? 'Sign in' : 'Create account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          <button type="button" onClick={switchMode}>
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </div>

        <div className="auth-footer">
          © 2026 TaskFlow. Keep moving forward.
        </div>
      </div>
    </div>
  )
}
