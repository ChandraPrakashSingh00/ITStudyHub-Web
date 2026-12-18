import { Link } from 'react-router'
import { Crown, Gem, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { PLAN_LABELS } from '../utils/plans'

// Small "Pro" / "Premium" pill. With locked, shows a lock instead of the plan icon.
export function PlanBadge({ tier, locked = false }) {
  if (!tier || tier === 'free') return null
  const Icon = locked ? Lock : tier === 'premium' ? Gem : Crown
  return (
    <span className={`badge plan-badge plan-${tier}`} title={locked ? `Needs the ${PLAN_LABELS[tier]} plan` : `${PLAN_LABELS[tier]} plan`}>
      <Icon size={12} /> {PLAN_LABELS[tier]}
    </span>
  )
}

// Box shown in place of locked content
export function UpgradeCard({ tier = 'pro', title, children, compact = false }) {
  const { user } = useAuth()
  const label = PLAN_LABELS[tier] ?? 'Pro'
  return (
    <div className={`upgrade-card ${compact ? 'compact' : ''}`} role="note">
      <span className={`upgrade-icon plan-${tier}`}>
        <Lock size={compact ? 18 : 22} />
      </span>
      <div className="upgrade-text">
        <strong>{title ?? `Unlock this with ${label}`}</strong>
        <p>{children ?? `This is part of the ${label} plan. Upgrade once with UPI, card or netbanking; there is no auto-renewal.`}</p>
      </div>
      <div className="upgrade-actions">
        <Link to="/pricing" className="btn btn-primary btn-sm">
          See plans <ArrowRight size={15} />
        </Link>
        {!user && (
          <Link to="/login" state={{ from: window.location.pathname }} className="btn btn-secondary btn-sm">
            Log in
          </Link>
        )}
      </div>
    </div>
  )
}

export default PlanBadge
