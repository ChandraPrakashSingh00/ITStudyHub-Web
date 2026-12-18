import { useState } from 'react'
import { Link } from 'react-router'
import { Sparkles, LoaderCircle, RefreshCw } from 'lucide-react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useConfig } from '../hooks/useConfig'
import Modal from './Modal'
import { hasTier } from '../utils/plans'
import Markdown from './Markdown'
import { Loader, ErrorMessage } from './ui'
import { formatDate } from '../utils/format'

// AI summary of an uploaded file. Made once (by the first student who asks), then saved for everyone.
export default function SummaryModal({ resource, onClose, onCreated }) {
  const { user, isStaff } = useAuth()
  const { aiEnabled } = useConfig()
  const { data, loading, error, setData } = useApi(`/resources/${resource._id}/summary`)
  const [busy, setBusy] = useState(false)
  const [genError, setGenError] = useState(null)

  async function generate(refresh = false) {
    setBusy(true)
    setGenError(null)
    try {
      const res = await api.post(`/resources/${resource._id}/summary`, refresh ? { refresh: true } : {})
      setData(res)
      onCreated?.()
    } catch (err) {
      setGenError(err)
    } finally {
      setBusy(false)
    }
  }

  let body
  if (loading) body = <Loader />
  else if (error) body = <ErrorMessage error={error} />
  else if (busy) {
    body = (
      <div className="ai-thinking" style={{ padding: '24px 0', justifyContent: 'center' }}>
        <LoaderCircle className="spin" size={20} /> The AI is reading the file. This can take up to a minute...
      </div>
    )
  } else if (data?.summary) {
    body = (
      <>
        <Markdown>{data.summary}</Markdown>
        <p className="xs muted mt-3">
          Written by AI{data.generatedAt ? ` on ${formatDate(data.generatedAt)}` : ''}. It can make mistakes, so check
          important facts against the notes.
        </p>
      </>
    )
  } else if (!user) {
    body = (
      <p className="muted">
        No summary yet. <Link to="/login">Log in</Link> to ask the AI for one.
      </p>
    )
  } else if (!aiEnabled) {
    body = <p className="muted">AI summaries are not available on this server.</p>
  } else if (!hasTier(user, 'pro')) {
    body = (
      <div className="ai-panel">
        <Sparkles size={22} color="var(--violet)" />
        <div className="spacer small">
          No summary yet. Creating AI summaries is part of the <strong>Pro</strong> plan: key concepts, definitions and likely exam
          questions in a minute.
        </div>
        <Link to="/pricing" className="btn btn-primary">
          See plans
        </Link>
      </div>
    )
  } else {
    body = (
      <div className="ai-panel">
        <Sparkles size={22} color="var(--violet)" />
        <div className="spacer small">
          Get a short revision summary of this file: key concepts, definitions and likely exam questions.
        </div>
        <button type="button" className="btn btn-primary" onClick={() => generate()}>
          Summarize
        </button>
      </div>
    )
  }

  return (
    <Modal title={`AI summary: ${resource.title}`} onClose={onClose} wide>
      <div className="modal-body stack">
        <ErrorMessage error={genError} />
        {body}
      </div>
      <div className="modal-footer">
        {isStaff && aiEnabled && data?.summary && !busy && (
          <button type="button" className="btn btn-ghost" onClick={() => generate(true)}>
            <RefreshCw size={15} /> Write again
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
