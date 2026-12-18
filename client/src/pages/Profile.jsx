import { useState } from 'react'
import { BadgeCheck, MailWarning } from 'lucide-react'
import { api, tokenStore } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useTitle } from '../hooks/useTitle'
import { Avatar, ErrorMessage } from '../components/ui'
import { COURSES, SEMESTERS, roleLabel } from '../utils/constants'
import { formatDate } from '../utils/format'

function ProfileForm() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({ name: user.name, course: user.course ?? '', semester: user.semester ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const updated = await api.patch('/auth/me', {
        name: form.name,
        course: form.course,
        semester: form.semester ? Number(form.semester) : null,
      })
      setUser(updated)
      toast.success('Profile updated')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2>Profile</h2>
      </div>
      <div className="card-body form">
        <ErrorMessage error={error} />
        <div className="field">
          <label className="label" htmlFor="p-name">Full name</label>
          <input id="p-name" className="input" value={form.name} onChange={update('name')} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="p-email">Email</label>
          <input id="p-email" className="input" value={user.email} disabled />
          {user.emailVerified ? (
            <span className="hint text-success">
              <BadgeCheck size={13} style={{ verticalAlign: '-2px' }} /> Verified
            </span>
          ) : (
            <span className="hint">
              <MailWarning size={13} style={{ verticalAlign: '-2px' }} /> Not verified yet. Use the banner at the top to get a new link.
            </span>
          )}
        </div>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="p-course">Course</label>
            <select id="p-course" className="select" value={form.course} onChange={update('course')}>
              <option value="">Not set</option>
              {COURSES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="p-sem">Semester</label>
            <select id="p-sem" className="select" value={form.semester} onChange={update('semester')}>
              <option value="">Not set</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  )
}

function PasswordForm() {
  const { user, setUser } = useAuth()
  const hasPassword = user.hasPassword !== false
  const toast = useToast()
  const empty = { currentPassword: '', newPassword: '', confirm: '' }
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.newPassword !== form.confirm) {
      setError(new Error('New passwords do not match'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await api.patch('/auth/me/password', {
        currentPassword: hasPassword ? form.currentPassword : undefined,
        newPassword: form.newPassword,
      })
      // Older sessions are logged out by the server; keep this one with the new token
      tokenStore.set(res.token)
      setUser(res.user)
      setForm(empty)
      toast.success(hasPassword ? 'Password changed. Other devices were logged out.' : 'Password set. You can now log in with email too.')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2>{hasPassword ? 'Change password' : 'Set a password'}</h2>
      </div>
      <div className="card-body form">
        <ErrorMessage error={error} />
        {hasPassword ? (
          <div className="field">
            <label className="label" htmlFor="cur-pass">Current password</label>
            <input
              id="cur-pass"
              type="password"
              className="input"
              value={form.currentPassword}
              onChange={update('currentPassword')}
              autoComplete="current-password"
              required
            />
          </div>
        ) : (
          <p className="small muted">You signed up with Google. Set a password to also log in with your email.</p>
        )}
        <div className="field">
          <label className="label" htmlFor="new-pass">New password</label>
          <input
            id="new-pass"
            type="password"
            className="input"
            value={form.newPassword}
            onChange={update('newPassword')}
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="confirm-pass">Confirm new password</label>
          <input
            id="confirm-pass"
            type="password"
            className="input"
            value={form.confirm}
            onChange={update('confirm')}
            autoComplete="new-password"
            required
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : hasPassword ? 'Update password' : 'Set password'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function Profile() {
  useTitle('Profile')
  const { user } = useAuth()

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="row mb-4" style={{ gap: 16 }}>
        <Avatar name={user.name} size="lg" />
        <div>
          <h1 className="page-title">{user.name}</h1>
          <p className="page-subtitle">
            {roleLabel(user.role)} · Joined {formatDate(user.createdAt)}
          </p>
        </div>
      </div>
      <div className="two-col">
        <ProfileForm />
        <PasswordForm />
      </div>
    </div>
  )
}
