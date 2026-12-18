import { useState } from 'react'
import { Link } from 'react-router'
import { MailCheck } from 'lucide-react'
import { api } from '../api/client'
import { useConfig } from '../hooks/useConfig'
import { useTitle } from '../hooks/useTitle'
import { ErrorMessage } from '../components/ui'
import AuthCard from './AuthCard'

export default function ForgotPassword() {
  useTitle('Forgot password')
  const { emailEnabled, loaded } = useConfig()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setSent(res.message)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Forgot your password?" subtitle="We will email you a link to set a new one">
      {sent ? (
        <div className="stack">
          <div className="alert alert-info">
            <MailCheck size={18} />
            <div>{sent}</div>
          </div>
          {loaded && !emailEnabled && (
            <p className="small muted">
              Email is not set up on this server yet, so the reset link was printed in the server console.
            </p>
          )}
          <Link to="/login" className="btn btn-secondary btn-block">
            Back to log in
          </Link>
        </div>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <ErrorMessage error={error} />
          <div className="field">
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? 'Sending...' : 'Send reset link'}
          </button>
          <p className="auth-foot" style={{ marginTop: 0 }}>
            Remembered it? <Link to="/login">Log in</Link>
          </p>
        </form>
      )}
    </AuthCard>
  )
}
