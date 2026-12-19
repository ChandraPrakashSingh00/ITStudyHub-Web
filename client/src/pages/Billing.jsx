import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CreditCard, Printer, ReceiptText, ArrowRight, Check, Clock } from 'lucide-react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import Modal from '../components/Modal'
import { PlanBadge } from '../components/PlanBadge'
import { Loader, ErrorMessage, EmptyState } from '../components/ui'
import { formatDate } from '../utils/format'
import { METHOD_LABELS, PLAN_LABELS, daysLeft, formatPaise, userTier } from '../utils/plans'

function Receipt({ payment, user, onClose }) {
  function print() {
    document.documentElement.classList.add('print-receipt')
    window.print()
    document.documentElement.classList.remove('print-receipt')
  }
  const rows = [
    ['Receipt no.', payment.receipt ?? payment.orderId],
    ['Date', formatDate(payment.paidAt ?? payment.createdAt)],
    ['Billed to', `${user.name} (${user.email})`],
    ['Plan', `${payment.planName ?? PLAN_LABELS[payment.plan]}, ${payment.durationDays} days`],
    payment.startsAt && ['Valid', `${formatDate(payment.startsAt)} to ${formatDate(payment.expiresAt)}`],
    ['Paid with', METHOD_LABELS[payment.method] ?? payment.method ?? 'Razorpay'],
    payment.paymentId && [payment.utr ? 'UTR' : 'Payment ID', payment.paymentId],
    !payment.orderId.startsWith('manual_') && ['Order ID', payment.orderId],
  ].filter(Boolean)

  return (
    <Modal title="Payment receipt" onClose={onClose}>
      <div className="modal-body">
        <div className="receipt">
          <div className="receipt-head">
            <strong>ITStudyHub</strong>
            <span className="badge badge-success">
              <Check size={12} /> Paid
            </span>
          </div>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="receipt-total">
            <span>Amount</span>
            <strong>{payment.amount > 0 ? formatPaise(payment.amount) : '₹0.00 (given by admin)'}</strong>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn btn-primary" onClick={print}>
          <Printer size={16} /> Print / Save as PDF
        </button>
      </div>
    </Modal>
  )
}

export default function Billing() {
  useTitle('My plan')
  const { user, isStaff, setUser } = useAuth()
  const { data: payments, loading, error, reload } = useApi('/payments/mine')
  const { data: plans } = useApi('/plans')
  const [receipt, setReceipt] = useState(null)
  const tier = userTier(user)
  const plan = plans?.find((p) => p.key === tier)
  const left = daysLeft(user.plan?.expiresAt)
  const waiting = payments?.find((p) => p.status === 'pending')

  // An admin may have approved a UPI payment since this page was opened, so get the current plan
  useEffect(() => {
    api.get('/auth/me').then(setUser, () => {})
  }, [setUser])

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">My plan</h1>
        <p className="page-subtitle">Your current plan, what it includes and your payment receipts.</p>
      </div>

      <div className={`card plan-summary plan-${tier}`}>
        <div className="card-body">
          <div className="plan-summary-top">
            <div>
              <div className="xs muted bold">CURRENT PLAN</div>
              <h2 className="plan-summary-name">
                {plan?.name ?? PLAN_LABELS[tier]} <PlanBadge tier={tier} />
              </h2>
              <p className="muted small">
                {isStaff
                  ? 'Teachers and admins get every feature.'
                  : tier === 'free'
                    ? 'Free forever. Upgrade any time for papers, AI help and more.'
                    : `Active until ${formatDate(user.plan.expiresAt)} · ${left} ${left === 1 ? 'day' : 'days'} left. It does not renew by itself.`}
              </p>
            </div>
            {!isStaff && (
              <Link to="/pricing" className="btn btn-primary">
                {tier === 'free' ? 'See plans' : tier === 'premium' ? 'Extend plan' : 'Extend or upgrade'} <ArrowRight size={16} />
              </Link>
            )}
          </div>
          {plan && (
            <ul className="plan-features inline">
              {plan.features.map((f) => (
                <li key={f}>
                  <Check size={16} /> {f}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {waiting && (
        <div className="alert alert-info mt-4" role="status">
          <Clock size={18} />
          <div>
            We are checking your UPI payment of {formatPaise(waiting.amount)} for {waiting.planName} (UTR {waiting.paymentId}). You will get a
            notification when your plan starts.
          </div>
        </div>
      )}

      <h2 className="section-title mt-4 mb-3">Payment history</h2>
      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : payments?.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments yet">
          When you buy a plan, the payment and its receipt show up here.
        </EmptyState>
      ) : (
        payments && (
          <div className="card table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Paid with</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="small">{formatDate(p.paidAt ?? p.createdAt)}</td>
                    <td>
                      <span className="bold">{p.planName ?? PLAN_LABELS[p.plan]}</span>
                      <div className="xs muted">{p.durationDays} days</div>
                    </td>
                    <td className="small">{formatPaise(p.amount)}</td>
                    <td className="small">{METHOD_LABELS[p.method] ?? p.method ?? '-'}</td>
                    <td>
                      {p.status === 'paid' ? (
                        <span className="badge badge-success">Paid</span>
                      ) : p.status === 'pending' ? (
                        <span className="badge badge-warning">Being checked</span>
                      ) : (
                        <>
                          <span className="badge badge-danger">Failed</span>
                          {p.error && <div className="xs muted">{p.error}</div>}
                        </>
                      )}
                    </td>
                    <td>
                      {p.status === 'paid' && (
                        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setReceipt(p)}>
                          <ReceiptText size={15} /> Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {receipt && <Receipt payment={receipt} user={user} onClose={() => setReceipt(null)} />}
    </>
  )
}
