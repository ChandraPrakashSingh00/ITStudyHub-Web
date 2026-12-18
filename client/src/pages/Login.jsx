import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { GraduationCap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import { ErrorMessage } from '../components/ui'
import GoogleButton from '../components/GoogleButton'

export default function Login() {
  useTitle('Log in')
  const { login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(form.email, form.password) // GuestOnly redirects once the user is set
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="card-body">
          <div className="auth-head">
            <div className="brand-mark">
              <GraduationCap size={24} />
            </div>
            <h1>Welcome back</h1>
            <p>Log in to continue studying</p>
          </div>

          <GoogleButton />

          <form className="form" onSubmit={handleSubmit}>
            <ErrorMessage error={error} />
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                required
                autoFocus
              />
            </div>
            <div className="field">
              <div className="label-row">
                <label className="label" htmlFor="password">Password</label>
                <Link to="/forgot-password" className="small">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                className="input"
                value={form.password}
                onChange={update('password')}
                autoComplete="current-password"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
              {busy ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="auth-foot">
            New here?{' '}
            <Link to="/register" state={location.state}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
