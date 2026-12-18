// Plans: free < pro < premium. The server decides what is locked; these helpers only label things.
export const PLAN_TIERS = ['free', 'pro', 'premium']
export const PLAN_LABELS = { free: 'Free', pro: 'Pro', premium: 'Premium' }

export const ACCESS_OPTIONS = [
  { value: 'free', label: 'Free: everyone' },
  { value: 'pro', label: 'Pro plan and above' },
  { value: 'premium', label: 'Premium plan only' },
]

const rank = (tier) => Math.max(0, PLAN_TIERS.indexOf(tier))

// The plan in force for this user right now (the server sends planTier with the user)
export const userTier = (user) => user?.planTier ?? 'free'
export const hasTier = (user, needed) => rank(userTier(user)) >= rank(needed || 'free')
export const isHigherTier = (a, b) => rank(a) > rank(b)

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const rupeesExact = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 })

// formatPrice(99) -> "₹99"; formatPaise(9900) -> "₹99.00"
export const formatPrice = (amount) => rupees.format(amount ?? 0)
export const formatPaise = (paise) => rupeesExact.format((paise ?? 0) / 100)

export function periodText(days) {
  if (days % 365 === 0) return days === 365 ? 'year' : `${days / 365} years`
  if (days === 30 || days === 31) return 'month'
  if (days % 30 === 0) return `${days / 30} months`
  return `${days} days`
}

export function daysLeft(expiresAt) {
  if (!expiresAt) return 0
  return Math.max(0, Math.ceil((new Date(expiresAt) - Date.now()) / 86400000))
}

export const METHOD_LABELS = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Netbanking',
  wallet: 'Wallet',
  emi: 'EMI',
  paylater: 'Pay later',
  manual: 'Given by admin',
}
