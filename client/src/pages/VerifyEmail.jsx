import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { MailCheck, CircleAlert } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import { Loader } from '../components/ui'
import AuthCard from './AuthCard'

export default function VerifyEmail() {
  useTitle('Verify email')
  const { token } = useParams()
  const { user, setUser } = useAuth()
  const [result, setResult] = useState(null) // { ok, message }

  useEffect(() => {
    let active = true
    api.post(`/auth/verify-email/${token}`).then(
      (res) => {
        if (!active) return
        setResult({ ok: true, email: res.email })
        // Hide the "verify your email" banner right away if this is the logged-in user's email
        setUser((u) => (u && u.email === res.email ? { ...u, emailVerified: true } : u))
      },
      (err) => active && setResult({ ok: false, message: err.message })
    )
    return () => {
      active = false
    }
  }, [token, setUser])

  return (
    <AuthCard title="Email verification">
      {!result ? (
        <Loader />
      ) : result.ok ? (
        <div className="stack">
          <div className="alert alert-info">
            <MailCheck size={18} />
            <div>
              <strong>{result.email}</strong> is verified. Thank you!
            </div>
          </div>
          <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary btn-block">
            {user ? 'Go to dashboard' : 'Log in'}
          </Link>
        </div>
      ) : (
        <div className="stack">
          <div className="alert alert-error">
            <CircleAlert size={18} />
            <div>{result.message}</div>
          </div>
          <p className="small muted">
            {user ? 'You can ask for a new link from the banner at the top of the page.' : 'Log in to ask for a new link.'}
          </p>
          <Link to={user ? '/dashboard' : '/login'} className="btn btn-secondary btn-block">
            {user ? 'Go to dashboard' : 'Log in'}
          </Link>
        </div>
      )}
    </AuthCard>
  )
}
