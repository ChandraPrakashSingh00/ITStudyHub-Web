import { useState } from 'react'
import { Search, CreditCard } from 'lucide-react'
import { qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useDebounce } from '../../hooks/useDebounce'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../../components/ui'
import { formatDate, formatNumber } from '../../utils/format'
import { METHOD_LABELS, PLAN_LABELS, formatPaise } from '../../utils/plans'

const STATUS_BADGE = { paid: 'badge-success', created: '', failed: 'badge-danger' }
const STATUS_LABEL = { paid: 'Paid', created: 'Not completed', failed: 'Failed' }

export default function AdminPayments() {
  useTitle('Payments')
  const [status, setStatus] = useState('paid')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounce(search.trim())
  const { data, loading, error, reload } = useApi(`/admin/payments${qs({ status, search: query, page })}`)
  const summary = data?.summary

  return (
    <>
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
            placeholder="Student, email or payment ID..."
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
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by status"
        >
          <option value="">All</option>
          <option value="paid">Paid</option>
          <option value="created">Not completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments here">
          Payments show up here as soon as students buy a plan.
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
                    <th>Payment ID</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((p) => (
                    <tr key={p._id}>
                      <td className="small">{formatDate(p.paidAt ?? p.createdAt)}</td>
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
                      <td className="xs muted">{p.paymentId ?? '-'}</td>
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
