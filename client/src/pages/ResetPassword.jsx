import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useTitle } from '../hooks/useTitle'
import { ErrorMessage } from '../components/ui'
import AuthCard from './AuthCard'

export default function ResetPassword() {
  useTitle('Set a new password')
  const { token } = useParams()
  const { setSession } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError(new Error('Passwords do not match'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      const user = setSession(await api.post(`/auth/reset-password/${token}`, { password: form.password }))
      toast.success('Password updated. You are logged in.')
      navigate(['teacher', 'admin'].includes(user.role) ? '/admin' : '/dashboard', { replace: true })
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Set a new password" subtitle="Choose a password you have not used here before">
      <form className="form" onSubmit={handleSubmit}>
        <ErrorMessage error={error} />
        <div className="field">
          <label className="label" htmlFor="password">New password</label>
          <input
            id="password"
            type="password"
            className="input"
            value={form.password}
            onChange={update('password')}
            autoComplete="new-password"
            minLength={6}
            required
            autoFocus
          />
          <span className="hint">At least 6 characters</span>
        </div>
        <div className="field">
          <label className="label" htmlFor="confirm">Confirm new password</label>
          <input
            id="confirm"
            type="password"
            className="input"
            value={form.confirm}
            onChange={update('confirm')}
            autoComplete="new-password"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
          {busy ? 'Saving...' : 'Save password and log in'}
        </button>
        <p className="auth-foot" style={{ marginTop: 0 }}>
          Link expired? <Link to="/forgot-password">Get a new one</Link>
        </p>
      </form>
    </AuthCard>
  )
}
