import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CircleCheck, Copy, Smartphone } from 'lucide-react'
import { api } from '../api/client'
import { useToast } from '../hooks/useToast'
import { formatPaise } from '../utils/plans'
import Modal from './Modal'
import { ErrorMessage } from './ui'

// Direct UPI payment: scan the QR code, pay, then send in the UTR number. An admin approves it later.
// order: the answer of POST /payments/order with mode "upi"
export default function UpiPaymentModal({ order, onClose, onFinish }) {
  const toast = useToast()
  const [utr, setUtr] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)
  const { upi, plan } = order

  async function copyId() {
    try {
      await navigator.clipboard.writeText(upi.id)
      toast.success('UPI ID copied')
    } catch {
      toast.error('Could not copy. Please select the UPI ID and copy it yourself.')
    }
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.post('/payments/upi', { orderId: order.orderId, utr })
      setSent(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <Modal title="Payment details sent" onClose={onFinish}>
        <div className="modal-body upi-sent" role="status">
          <CircleCheck size={44} />
          <h3>We are checking your payment</h3>
          <p>
            An admin will match UTR <strong>{utr}</strong> with our bank account. You will get a notification as soon as your {plan.name} plan
            starts.
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onFinish}>
            Go to My plan
          </button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={`Pay for ${plan.name} with UPI`} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="modal-body">
          <div className="upi-pay">
            <div className="upi-amount">
              <strong>{formatPaise(order.amount)}</strong>
              <span>
                {plan.name} plan, {plan.durationDays} days
              </span>
            </div>
            <div className="upi-qr">
              <QRCodeSVG value={upi.link} size={196} level="M" marginSize={2} title={`UPI QR code to pay ${formatPaise(order.amount)}`} />
            </div>
            <p className="small muted">Scan with GPay, PhonePe, Paytm or any UPI app</p>
            <a href={upi.link} className="btn btn-navy btn-block upi-open-app">
              <Smartphone size={17} /> Open UPI app
            </a>
            <dl className="upi-details">
              <div>
                <dt>UPI ID</dt>
                <dd>
                  {upi.id}
                  <button type="button" className="btn btn-ghost btn-icon" onClick={copyId} aria-label="Copy UPI ID" title="Copy UPI ID">
                    <Copy size={16} />
                  </button>
                </dd>
              </div>
              <div>
                <dt>Name</dt>
                <dd>{upi.name}</dd>
              </div>
              <div>
                <dt>Note</dt>
                <dd>{upi.note}</dd>
              </div>
            </dl>
          </div>

          <div className="field">
            <label className="label" htmlFor="upi-utr">
              After paying, enter the UTR number
            </label>
            <input
              id="upi-utr"
              className="input"
              inputMode="numeric"
              autoComplete="off"
              placeholder="12 digits"
              value={utr}
              onChange={(e) => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))}
              aria-describedby="upi-utr-help"
              required
            />
            <p id="upi-utr-help" className="xs muted">
              Open the payment in your UPI app: it is called UTR, UPI Ref No. or UPI transaction ID. Closed this window after paying? Choose the
              same plan again to come back here.
            </p>
          </div>
          <ErrorMessage error={error} />
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || utr.length !== 12}>
            {busy ? 'Sending...' : 'I have paid'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
