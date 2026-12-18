import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Check, Tag, ShieldCheck, Smartphone, RefreshCcwDot, ReceiptText, Sparkles } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useConfig } from '../hooks/useConfig'
import { useToast } from '../hooks/useToast'
import { useTitle } from '../hooks/useTitle'
import PageBanner from '../components/PageBanner'
import { PlanBadge } from '../components/PlanBadge'
import { Loader, ErrorMessage } from '../components/ui'
import { formatDate } from '../utils/format'
import { buyPlan } from '../utils/checkout'
import { PLAN_LABELS, formatPrice, isHigherTier, periodText, userTier } from '../utils/plans'

const TRUST = [
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Payments are handled by Razorpay. We never see your card or UPI PIN.' },
  { icon: Smartphone, title: 'Pay your way', text: 'UPI (GPay, PhonePe, Paytm), debit and credit cards, netbanking and wallets.' },
  { icon: RefreshCcwDot, title: 'No auto-renewal', text: 'Pay once for the period. Nothing is charged again unless you choose to.' },
  { icon: ReceiptText, title: 'Receipt every time', text: 'Every payment shows up in My plan with a printable receipt.' },
]

const FAQ = [
  {
    q: 'What happens when my plan ends?',
    a: 'You go back to the Free plan. Your progress, saved resources, quiz history and points all stay. Buy again whenever you need it.',
  },
  {
    q: 'I already have Pro. Can I extend it or move to Premium?',
    a: 'Buying Pro again adds the days to the end of your current plan. Premium starts right away and replaces the Pro days that are left.',
  },
  {
    q: 'Money was taken but my plan is not active. What now?',
    a: 'Plans usually start within a few seconds. If yours has not, send us a message from the Contact page with the payment ID from your bank or UPI app, and we will sort it out.',
  },
  {
    q: 'Do teachers need a plan?',
    a: 'No. Teachers and admins get every feature for free so they can manage the content.',
  },
]

function PlanCard({ plan, current, user, busy, onBuy, paymentsEnabled, isStaff }) {
  const isCurrent = plan.key === current
  const free = plan.key === 'free'

  let action
  if (free) {
    action = !user ? (
      <Link to="/register" className="btn btn-secondary btn-block">
        Create free account
      </Link>
    ) : (
      <button type="button" className="btn btn-secondary btn-block" disabled>
        {isCurrent ? 'Your current plan' : 'Included'}
      </button>
    )
  } else if (isStaff) {
    action = (
      <button type="button" className="btn btn-secondary btn-block" disabled>
        Included for staff
      </button>
    )
  } else if (isHigherTier(current, plan.key)) {
    action = (
      <button type="button" className="btn btn-secondary btn-block" disabled>
        Included in {PLAN_LABELS[current]}
      </button>
    )
  } else {
    const label = !user ? `Get ${plan.name}` : isCurrent ? `Extend by ${plan.durationDays} days` : current === 'free' ? `Get ${plan.name}` : `Upgrade to ${plan.name}`
    action = (
      <button
        type="button"
        className={`btn btn-block ${plan.highlight ? 'btn-primary' : 'btn-navy'}`}
        onClick={() => onBuy(plan)}
        disabled={Boolean(busy) || (user && !paymentsEnabled)}
        aria-label={`${label}: ${formatPrice(plan.price)}`}
      >
        {busy === plan.key ? 'Opening payment...' : label}
      </button>
    )
  }

  return (
    <article className={`plan-card plan-${plan.key} ${plan.highlight ? 'highlight' : ''} ${isCurrent ? 'current' : ''}`}>
      {plan.highlight && <div className="plan-ribbon">Most popular</div>}
      <header>
        <div className="plan-name">
          {plan.name}
          {isCurrent && user && <span className="badge badge-success">Your plan</span>}
        </div>
        {plan.tagline && <p className="plan-tagline">{plan.tagline}</p>}
        <div className="plan-price">
          <span className="plan-amount">{free ? '₹0' : formatPrice(plan.price)}</span>
          <span className="plan-period">{free ? 'forever' : `/ ${periodText(plan.durationDays)}`}</span>
        </div>
        {!free && plan.durationDays && <p className="plan-note">One-time payment for {plan.durationDays} days</p>}
      </header>
      <ul className="plan-features">
        {plan.features.map((f) => (
          <li key={f}>
            <Check size={17} /> {f}
          </li>
        ))}
      </ul>
      <div className="plan-action">{action}</div>
    </article>
  )
}

export default function Pricing() {
  useTitle('Pricing')
  const { user, isStaff, isAdmin, setUser } = useAuth()
  const { paymentsEnabled, loaded } = useConfig()
  const toast = useToast()
  const navigate = useNavigate()
  const { data: plans, loading, error, reload } = useApi('/plans')
  const [busy, setBusy] = useState(null)
  const current = userTier(user)

  async function onBuy(plan) {
    if (!user) {
      navigate('/login', { state: { from: '/pricing' } })
      return
    }
    if (current !== 'free' && current !== plan.key) {
      const left = user.plan?.expiresAt ? ` (${PLAN_LABELS[current]} until ${formatDate(user.plan.expiresAt)})` : ''
      if (!window.confirm(`${plan.name} starts today and replaces your current plan${left}. Continue?`)) return
    }
    setBusy(plan.key)
    try {
      const result = await buyPlan(plan.key)
      if (result) {
        setUser(result.user)
        toast.success(`Payment successful. ${plan.name} is active until ${formatDate(result.user.plan.expiresAt)}.`)
        navigate('/billing')
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageBanner
        icon={Tag}
        tone="orange"
        eyebrow="Pricing"
        title="Simple plans for every student"
        subtitle="Start free. Upgrade when exams come close. Pay once with UPI, card or netbanking; no auto-renewal."
      />

      {user && current !== 'free' && !isStaff && (
        <div className="alert alert-info plan-status-bar">
          <Sparkles size={18} />
          <span>
            You are on <PlanBadge tier={current} /> until <strong>{formatDate(user.plan.expiresAt)}</strong>.
          </span>
          <Link to="/billing" className="bold">
            My plan and receipts
          </Link>
        </div>
      )}
      {loaded && !paymentsEnabled && user && !isStaff && (
        <div className="alert alert-warning">Online payments are not switched on yet. Please check back soon.</div>
      )}
      {loaded && !paymentsEnabled && isAdmin && (
        <div className="alert alert-warning">
          Online payments are off. Add <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> to <code>server/.env</code> and restart the
          server. Test keys are free at dashboard.razorpay.com (Settings, API Keys).
        </div>
      )}

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : (
        plans && (
          <div className="plan-grid">
            {plans.map((plan) => (
              <PlanCard
                key={plan.key}
                plan={plan}
                current={current}
                user={user}
                busy={busy}
                onBuy={onBuy}
                paymentsEnabled={paymentsEnabled}
                isStaff={isStaff}
              />
            ))}
          </div>
        )
      )}

      <section className="trust-row" aria-label="About payments">
        {TRUST.map(({ icon: Icon, title, text }) => (
          <div key={title} className="trust-item">
            <Icon size={22} />
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="faq">
        <h2 className="section-title">Questions about plans</h2>
        {FAQ.map(({ q, a }) => (
          <details key={q} className="card faq-item">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </>
  )
}
