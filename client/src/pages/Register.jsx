import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { GraduationCap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import { ErrorMessage } from '../components/ui'
import GoogleButton from '../components/GoogleButton'
import { COURSES, SEMESTERS } from '../utils/constants'

export default function Register() {
  useTitle('Sign up')
  const { register } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', course: '', semester: '' })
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
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        course: form.course || undefined,
        semester: form.semester ? Number(form.semester) : undefined,
      })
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
            <h1>Create your account</h1>
            <p>Notes, papers, quizzes and more, all in one place</p>
          </div>

          <GoogleButton text="signup_with" />

          <form className="form" onSubmit={handleSubmit}>
            <ErrorMessage error={error} />
            <div className="field">
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" value={form.name} onChange={update('name')} autoComplete="name" required autoFocus />
            </div>
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={form.email} onChange={update('email')} autoComplete="email" required />
            </div>
            <div className="form-row">
              <div className="field">
                <label className="label" htmlFor="course">
                  Course <span className="optional">(optional)</span>
                </label>
                <select id="course" className="select" value={form.course} onChange={update('course')}>
                  <option value="">Select</option>
                  {COURSES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="semester">
                  Semester <span className="optional">(optional)</span>
                </label>
                <select id="semester" className="select" value={form.semester} onChange={update('semester')}>
                  <option value="">Select</option>
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                value={form.password}
                onChange={update('password')}
                autoComplete="new-password"
                minLength={6}
                required
              />
              <span className="hint">At least 6 characters</span>
            </div>
            <div className="field">
              <label className="label" htmlFor="confirm">Confirm password</label>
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
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-foot">
            Already have an account?{' '}
            <Link to="/login" state={location.state}>
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
