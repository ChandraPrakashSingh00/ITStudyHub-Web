import { useState } from 'react'
import { Link } from 'react-router'
import { Save } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useConfig } from '../../hooks/useConfig'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage } from '../../components/ui'
import { PlanBadge } from '../../components/PlanBadge'

function PlanForm({ plan, onSaved }) {
  const toast = useToast()
  const free = plan.key === 'free'
  const [form, setForm] = useState({
    name: plan.name,
    tagline: plan.tagline ?? '',
    price: plan.price,
    durationDays: plan.durationDays,
    features: plan.features.join('\n'),
    highlight: plan.highlight,
    active: plan.active,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const id = (field) => `plan-${plan.key}-${field}`
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const body = { ...form, features: form.features.split('\n') }
      if (free) {
        delete body.price
        delete body.durationDays
        delete body.active
      }
      await api.patch(`/plans/${plan.key}`, body)
      toast.success(`${form.name} plan saved`)
      onSaved()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card admin-plan" onSubmit={submit} aria-label={`${plan.name} plan`}>
      <div className="card-body form">
        <div className="row">
          <h3 className="spacer">
            {plan.name} <PlanBadge tier={plan.key} />
          </h3>
          {!plan.active && <span className="badge badge-warning">Hidden</span>}
        </div>
        <ErrorMessage error={error} />
        <div className="field">
          <label className="label" htmlFor={id('name')}>Name</label>
          <input id={id('name')} className="input" value={form.name} onChange={update('name')} maxLength={30} required />
        </div>
        <div className="field">
          <label className="label" htmlFor={id('tagline')}>Tagline</label>
          <input id={id('tagline')} className="input" value={form.tagline} onChange={update('tagline')} maxLength={100} />
        </div>
        {!free && (
          <div className="form-row">
            <div className="field">
              <label className="label" htmlFor={id('price')}>Price (₹)</label>
              <input id={id('price')} className="input" type="number" min={1} max={100000} step={1} value={form.price} onChange={update('price')} required />
            </div>
            <div className="field">
              <label className="label" htmlFor={id('days')}>Length (days)</label>
              <input id={id('days')} className="input" type="number" min={1} max={730} step={1} value={form.durationDays} onChange={update('durationDays')} required />
            </div>
          </div>
        )}
        <div className="field">
          <label className="label" htmlFor={id('features')}>
            Features <span className="optional">(one per line, max 12)</span>
          </label>
          <textarea id={id('features')} className="textarea" rows={6} value={form.features} onChange={update('features')} />
        </div>
        <label className="switch">
          <input type="checkbox" checked={form.highlight} onChange={update('highlight')} /> Show as "Most popular"
        </label>
        {!free && (
          <label className="switch">
            <input type="checkbox" checked={form.active} onChange={update('active')} /> On sale (shown on the pricing page)
          </label>
        )}
        <div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Save size={16} /> {busy ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function AdminPlans() {
  useTitle('Plans')
  const { paymentsEnabled, paymentMode } = useConfig()
  const { data: plans, loading, error, reload } = useApi('/plans?all=true')

  return (
    <>
      {paymentsEnabled ? (
        <div className="alert alert-info mb-3">
          <div>
            {paymentMode === 'upi' ? (
              <>
                UPI payments are on. Approve each one in the <Link to="/admin/payments?status=pending">Payments</Link> tab.
              </>
            ) : (
              'Online payments are on (Razorpay).'
            )}{' '}
            Changes apply to new purchases only.
          </div>
        </div>
      ) : (
        <div className="alert alert-warning mb-3">
          <div>
            Online payments are off, so students cannot buy plans yet. Add your UPI ID as <code>UPI_ID</code> (or Razorpay keys) to{' '}
            <code>server/.env</code> and restart the server. Until then you can give plans by hand from the <Link to="/admin/users">Users</Link> tab.
          </div>
        </div>
      )}
      <p className="muted small mb-3">
        What a plan unlocks: set <strong>Access</strong> on a resource, quiz or interview question to Pro or Premium. The AI helper needs Pro;
        Premium gets three times the AI limit and its messages are marked as priority.
      </p>
      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : (
        <div className="admin-plan-grid">
          {plans?.map((plan) => (
            <PlanForm key={`${plan.key}-${plan.updatedAt}`} plan={plan} onSaved={reload} />
          ))}
        </div>
      )}
    </>
  )
}
