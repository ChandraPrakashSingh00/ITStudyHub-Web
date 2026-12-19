// Buying a plan:
// 1. createOrder: the server creates an order for the plan (the price always comes from the server).
//    order.mode says how to pay: "upi" (see UpiPaymentModal) or "razorpay"
// 2. payWithRazorpay: Razorpay's window takes the payment (UPI, cards, netbanking and wallets)
// 3. the server checks Razorpay's signature and starts the plan
import { api } from '../api/client'

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'
let scriptPromise = null

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('The payment window did not load')))
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new Error('Could not load the payment window. Check your internet connection and try again.'))
    }
    document.body.appendChild(script)
  })
  return scriptPromise
}

export const createOrder = (planKey) => api.post('/payments/order', { plan: planKey })

// Resolves with { payment, user } once the payment is verified, or null if the window was closed.
export async function payWithRazorpay(order) {
  const Razorpay = await loadRazorpay()

  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'ITStudyHub',
      description: `${order.plan.name} plan, ${order.plan.durationDays} days`,
      prefill: order.prefill,
      notes: { plan: order.plan.key },
      theme: { color: '#c9480a' },
      handler: (res) =>
        api
          .post('/payments/verify', {
            orderId: res.razorpay_order_id,
            paymentId: res.razorpay_payment_id,
            signature: res.razorpay_signature,
          })
          .then(resolve, reject),
      modal: { ondismiss: () => resolve(null), confirm_close: true },
    })
    // The window shows the error and lets the student try again; we only note it for the history
    checkout.on('payment.failed', (res) => {
      api.post('/payments/failed', { orderId: order.orderId, reason: res.error?.description }).catch(() => {})
    })
    checkout.open()
  })
}
