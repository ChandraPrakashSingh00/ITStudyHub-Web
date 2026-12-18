import { useState } from 'react'
import { Search, Trash2, Users, BadgeCheck, Gift } from 'lucide-react'
import { api, qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { useDebounce } from '../../hooks/useDebounce'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, Pagination, Avatar, RoleBadge } from '../../components/ui'
import { formatDate } from '../../utils/format'
import { ROLES, roleLabel } from '../../utils/constants'
import Modal from '../../components/Modal'
import { PlanBadge } from '../../components/PlanBadge'
import { PLAN_LABELS } from '../../utils/plans'

// For payments made outside the site (cash, UPI to the college account...)
function GivePlanForm({ user, onDone, onCancel }) {
  const toast = useToast()
  const [plan, setPlan] = useState(user.planTier === 'free' ? 'pro' : user.planTier)
  const [days, setDays] = useState(30)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const active = user.planTier !== 'free'

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.patch(`/admin/users/${user._id}/plan`, { plan, days: Number(days) })
      toast.success(plan === 'free' ? `${user.name} is back on Free` : `${user.name} now has ${PLAN_LABELS[plan]}`)
      onDone()
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="modal-body form">
        <ErrorMessage error={error} />
        <p className="small muted">
          {active ? `${user.name} has ${PLAN_LABELS[user.planTier]} until ${formatDate(user.plan.expiresAt)}. ` : `${user.name} is on the Free plan. `}
          Giving the same plan adds the days to the end; another plan starts today. It shows in their payment history as given by an admin.
        </p>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="gp-plan">Plan</label>
            <select id="gp-plan" className="select" value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value="pro">Pro</option>
              <option value="premium">Premium</option>
              {active && <option value="free">Free (end the current plan)</option>}
            </select>
          </div>
          {plan !== 'free' && (
            <div className="field">
              <label className="label" htmlFor="gp-days">Days</label>
              <input id="gp-days" className="input" type="number" min={1} max={730} value={days} onChange={(e) => setDays(e.target.value)} required />
            </div>
          )}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : plan === 'free' ? 'End plan' : 'Give plan'}
        </button>
      </div>
    </form>
  )
}

const ROLE_HELP = {
  student: 'They will lose any staff access.',
  teacher: 'They will be able to manage subjects, resources, quizzes and notices, and moderate doubts.',
  admin: 'They will be able to manage all content AND all user accounts.',
}

export default function AdminUsers() {
  useTitle('Manage users')
  const { user: me } = useAuth()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [giving, setGiving] = useState(null)
  const query = useDebounce(search.trim())

  const { data, loading, error, reload } = useApi(`/admin/users${qs({ search: query, role, page })}`)

  async function changeRole(user, next) {
    if (next === user.role) return
    if (!window.confirm(`Make ${user.name} a ${roleLabel(next).toLowerCase()}? ${ROLE_HELP[next]}`)) return
    try {
      await api.patch(`/admin/users/${user._id}/role`, { role: next })
      toast.success(`${user.name} is now a ${roleLabel(next).toLowerCase()}`)
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function remove(user) {
    if (!window.confirm(`Delete ${user.name}'s account? Their progress and quiz attempts will be removed.`)) return
    try {
      await api.del(`/admin/users/${user._id}`)
      toast.success('User deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search users"
          />
        </div>
        <div className="segmented" role="group" aria-label="Role">
          {[
            ['', 'All'],
            ['student', 'Students'],
            ['teacher', 'Teachers'],
            ['admin', 'Admins'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={role === value ? 'active' : ''}
              onClick={() => {
                setRole(value)
                setPage(1)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        data && (
          <>
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Plan</th>
                    <th>Course</th>
                    <th>Joined</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => {
                    const isMe = u._id === me._id
                    return (
                      <tr key={u._id}>
                        <td>
                          <div className="row" style={{ flexWrap: 'nowrap', gap: 10 }}>
                            <Avatar name={u.name} size="sm" />
                            <div>
                              <div className="bold">
                                {u.name} {isMe && <span className="xs muted">(you)</span>}
                              </div>
                              <div className="xs muted">
                                {u.email}{' '}
                                {u.emailVerified && <BadgeCheck size={13} color="var(--success)" aria-label="Email verified" style={{ verticalAlign: '-2px' }} />}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {isMe ? (
                            <RoleBadge role={u.role} />
                          ) : (
                            <select
                              className="select"
                              style={{ width: 'auto', padding: '6px 10px' }}
                              value={u.role}
                              onChange={(e) => changeRole(u, e.target.value)}
                              aria-label={`Role of ${u.name}`}
                            >
                              {ROLES.map((r) => (
                                <option key={r.value} value={r.value}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td className="small">
                          {u.role !== 'student' ? (
                            <span className="muted">All features</span>
                          ) : u.planTier === 'free' ? (
                            <span className="muted">Free</span>
                          ) : (
                            <>
                              <PlanBadge tier={u.planTier} />
                              <div className="xs muted">until {formatDate(u.plan.expiresAt)}</div>
                            </>
                          )}
                        </td>
                        <td className="small muted">
                          {[u.course, u.semester && `Sem ${u.semester}`].filter(Boolean).join(' · ') || '-'}
                        </td>
                        <td className="small muted">{formatDate(u.createdAt)}</td>
                        <td>
                          {!isMe && (
                            <div className="actions">
                              {u.role === 'student' && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  onClick={() => setGiving(u)}
                                  aria-label={`Give a plan to ${u.name}`}
                                  title="Give a plan"
                                >
                                  <Gift size={16} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-danger-ghost btn-icon"
                                onClick={() => remove(u)}
                                aria-label={`Delete ${u.name}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {giving && (
        <Modal title={`Give a plan to ${giving.name}`} onClose={() => setGiving(null)}>
          <GivePlanForm
            user={giving}
            onCancel={() => setGiving(null)}
            onDone={() => {
              setGiving(null)
              reload()
            }}
          />
        </Modal>
      )}
    </>
  )
}
