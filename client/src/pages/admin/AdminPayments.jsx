import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Search, CreditCard, Check, X, Clock } from 'lucide-react'
import { api, qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useDebounce } from '../../hooks/useDebounce'
import { useTitle } from '../../hooks/useTitle'
import { useToast } from '../../hooks/useToast'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../../components/ui'
import { formatDate, formatNumber } from '../../utils/format'
import { METHOD_LABELS, PLAN_LABELS, formatPaise } from '../../utils/plans'

const STATUS_BADGE = { pending: 'badge-warning', paid: 'badge-success', created: '', failed: 'badge-danger' }
const STATUS_LABEL = { pending: 'To check', paid: 'Paid', created: 'Not completed', failed: 'Failed' }

export default function AdminPayments() {
  useTitle('Payments')
  const toast = useToast()
  // The status is in the address, so a notification can open the payments that need a check
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'paid'
  const [busy, setBusy] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounce(search.trim())
  const { data, loading, error, reload } = useApi(`/admin/payments${qs({ status, search: query, page })}`)
  const summary = data?.summary

  function showStatus(value) {
    setParams({ status: value }, { replace: true })
    setPage(1)
  }

  async function review(payment, body, message) {
    setBusy(payment._id)
    try {
      await api.patch(`/admin/payments/${payment._id}`, body)
      toast.success(message)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(null)
      reload()
    }
  }

  function approve(p) {
    const question = `Is ${formatPaise(p.amount)} with UTR ${p.paymentId} in your bank account?\n\nOK starts the ${p.planName} plan for ${p.user?.name ?? 'this student'}.`
    if (window.confirm(question)) review(p, { action: 'approve' }, 'Payment approved, the plan has started')
  }

  function reject(p) {
    const reason = window.prompt('Reject this payment? The student will see this reason:', 'We could not find this payment in our bank account')
    if (reason !== null) review(p, { action: 'reject', reason }, 'Payment rejected')
  }

  return (
    <>
      {summary?.pendingCount > 0 && status !== 'pending' && (
        <div className="alert alert-warning mb-3">
          <Clock size={18} />
          <div className="spacer">
            {summary.pendingCount === 1 ? '1 UPI payment needs' : `${summary.pendingCount} UPI payments need`} a check before the plan starts.
          </div>
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => showStatus('pending')}>
            Check now
          </button>
        </div>
      )}
      {status === 'pending' && (
        <div className="alert alert-info mb-3">
          Look for the UTR or the note in your bank account or UPI app and compare the amount. Approve only money that has arrived: a UTR or a
          screenshot alone proves nothing.
        </div>
      )}
      {summary && (
        <div className="grid grid-stats mb-4">
          <div className="card stat-card">
            <div className="stat-value">{formatPaise(summary.revenue)}</div>
            <div className="stat-label">Total revenue</div>
          </div>
          <div className="card stat-card">
            <div className="stat-value">{formatPaise(summary.revenueLast30Days)}</div>
            <div className="stat-label">Last 30 days</div>
          </div>
          <div className="card stat-card">
            <div className="stat-value">{formatNumber(summary.paidCount)}</div>
            <div className="stat-label">Paid orders</div>
          </div>
          <div className="card stat-card">
            <div className="stat-value">
              {formatNumber(summary.subscribers.pro)} / {formatNumber(summary.subscribers.premium)}
            </div>
            <div className="stat-label">Active Pro / Premium</div>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Student, email, UTR or payment ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search payments"
          />
        </div>
        <select
          className="select"
          value={status}
          onChange={(e) => showStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All</option>
          <option value="pending">To check</option>
          <option value="paid">Paid</option>
          <option value="created">Not completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState icon={CreditCard} title={status === 'pending' ? 'Nothing to check' : 'No payments here'}>
          {status === 'pending' ? 'New UPI payments show up here when students enter their UTR number.' : 'Payments show up here as soon as students buy a plan.'}
        </EmptyState>
      ) : (
        data && (
          <>
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student</th>
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Payment ID / UTR</th>
                    {status === 'pending' && <th />}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((p) => (
                    <tr key={p._id}>
                      <td className="small">{formatDate(p.paidAt ?? p.submittedAt ?? p.createdAt)}</td>
                      <td>
                        <div className="bold small">{p.user?.name ?? 'Deleted account'}</div>
                        <div className="xs muted">{p.user?.email}</div>
                      </td>
                      <td className="small">
                        {p.planName ?? PLAN_LABELS[p.plan]}
                        <div className="xs muted">
                          {p.durationDays} days{p.expiresAt && `, until ${formatDate(p.expiresAt)}`}
                        </div>
                      </td>
                      <td className="small">{formatPaise(p.amount)}</td>
                      <td className="small">{METHOD_LABELS[p.method] ?? p.method ?? '-'}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[p.status]}`} title={p.error}>
                          {STATUS_LABEL[p.status]}
                        </span>
                      </td>
                      <td className="xs muted">
                        {p.paymentId ?? '-'}
                        {p.method === 'upi' && p.orderId.startsWith('upi_') && <div>Note: {p.receipt}</div>}
                      </td>
                      {status === 'pending' && (
                        <td>
                          <div className="actions">
                            <button type="button" className="btn btn-sm btn-success-soft" disabled={busy === p._id} onClick={() => approve(p)}>
                              <Check size={15} /> Approve
                            </button>
                            <button type="button" className="btn btn-sm btn-danger-ghost" disabled={busy === p._id} onClick={() => reject(p)}>
                              <X size={15} /> Reject
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}
    </>
  )
}
