import { useState } from 'react'
import { Flag } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { REPORT_REASONS } from '../utils/constants'
import Modal from './Modal'
import { ErrorMessage } from './ui'

// "Report" button for a doubt or an answer. Hidden for guests and for your own posts.
export default function ReportButton({ targetType, target, authorId }) {
  const { user } = useAuth()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (!user || (authorId && authorId === user._id)) return null

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await api.post('/reports', { targetType, target, reason, details: details.trim() || undefined })
      toast.success(res.message)
      setOpen(false)
      setReason('')
      setDetails('')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(true)} title="Report to moderators">
        <Flag size={14} /> Report
      </button>
      {open && (
        <Modal title={`Report this ${targetType}`} onClose={() => setOpen(false)}>
          <form onSubmit={submit}>
            <div className="modal-body form">
              <ErrorMessage error={error} />
              <fieldset className="choice-list" style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="label" style={{ marginBottom: 8 }}>
                  What is wrong with it?
                </legend>
                {REPORT_REASONS.map((r) => (
                  <label key={r.value} className="choice">
                    <input
                      type="radio"
                      name="reason"
                      value={r.value}
                      checked={reason === r.value}
                      onChange={() => setReason(r.value)}
                      required
                    />
                    {r.label}
                  </label>
                ))}
              </fieldset>
              <div className="field">
                <label className="label" htmlFor="report-details">
                  Details <span className="optional">(optional)</span>
                </label>
                <textarea
                  id="report-details"
                  className="textarea"
                  rows={3}
                  maxLength={500}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Anything that helps the moderators"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-danger" disabled={busy || !reason}>
                {busy ? 'Sending...' : 'Send report'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
