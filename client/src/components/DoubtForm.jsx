import { useState } from 'react'
import { ErrorMessage } from './ui'
import MarkdownEditor from './MarkdownEditor'

// Used inside a <Modal> to ask a new doubt or edit one
export default function DoubtForm({ initial, subjects = [], submitLabel = 'Post doubt', onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    body: initial?.body ?? '',
    subject: initial?.subject?._id ?? '',
    tags: initial?.tags?.join(', ') ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSubmit({ ...form, subject: form.subject || null })
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body form">
        <ErrorMessage error={error} />
        <div className="field">
          <label className="label" htmlFor="doubt-title">Title</label>
          <input
            id="doubt-title"
            className="input"
            value={form.title}
            onChange={update('title')}
            placeholder="e.g. What is the difference between 2NF and 3NF?"
            maxLength={200}
            required
            autoFocus
          />
        </div>
        <MarkdownEditor
          id="doubt-body"
          label="Details"
          value={form.body}
          onChange={(body) => setForm((f) => ({ ...f, body }))}
          placeholder="Explain what you tried and where you are stuck. Paste code inside ``` blocks."
          rows={7}
          maxLength={5000}
          required
        />
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="doubt-subject">
              Subject <span className="optional">(optional)</span>
            </label>
            <select id="doubt-subject" className="select" value={form.subject} onChange={update('subject')}>
              <option value="">No subject</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="doubt-tags">
              Tags <span className="optional">(optional)</span>
            </label>
            <input id="doubt-tags" className="input" value={form.tags} onChange={update('tags')} placeholder="sql, joins" />
            <span className="hint">Comma separated, up to 5</span>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
