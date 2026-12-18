import { LoaderCircle, CircleAlert, Inbox, ChevronLeft, ChevronRight, ShieldCheck, GraduationCap } from 'lucide-react'
import { colorFor, initials } from '../utils/format'
import { DIFFICULTIES } from '../utils/constants'

export function Loader({ label = 'Loading' }) {
  return (
    <div className="loader" role="status">
      <LoaderCircle className="spin" size={28} />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="alert alert-error" role="alert">
      <CircleAlert size={18} />
      <div className="spacer">{error.message || String(error)}</div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={24} />
      </div>
      {title && <h3>{title}</h3>}
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function Avatar({ name, size }) {
  return (
    <span className={`avatar ${size ?? ''}`} style={{ background: colorFor(name) }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export function DifficultyBadge({ level }) {
  const d = DIFFICULTIES.find((x) => x.value === level) ?? DIFFICULTIES[1]
  return <span className={`badge ${d.badge}`}>{d.label}</span>
}

export function ProgressBar({ value, success, label }) {
  const pct = Math.min(100, Math.max(0, value || 0))
  return (
    <div
      className={`progress ${success ? 'success' : ''}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress-bar" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft size={16} /> Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button type="button" className="btn btn-sm btn-secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight size={16} />
      </button>
    </nav>
  )
}

// Small label for teachers and admins (students get none)
export function RoleBadge({ role }) {
  if (role === 'admin') {
    return (
      <span className="badge badge-info">
        <ShieldCheck size={12} /> Admin
      </span>
    )
  }
  if (role === 'teacher') {
    return (
      <span className="badge badge-success">
        <GraduationCap size={12} /> Teacher
      </span>
    )
  }
  return null
}
