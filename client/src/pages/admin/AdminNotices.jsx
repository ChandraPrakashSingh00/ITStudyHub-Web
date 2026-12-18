import { useState } from 'react'
import { Plus, Pencil, Trash2, Megaphone, Pin, PinOff } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import Modal from '../../components/Modal'
import Markdown from '../../components/Markdown'
import MarkdownEditor from '../../components/MarkdownEditor'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../../components/ui'
import { formatDate } from '../../utils/format'

function NoticeForm({ notice, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: notice?.title ?? '',
    body: notice?.body ?? '',
    pinned: notice?.pinned ?? false,
    notify: true,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (notice) await api.patch(`/notices/${notice._id}`, { title: form.title, body: form.body, pinned: form.pinned })
      else await api.post('/notices', form)
      onSaved(notice ? 'Notice updated' : form.notify ? 'Notice posted and everyone notified' : 'Notice posted')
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
          <label className="label" htmlFor="n-title">Title</label>
          <input
            id="n-title"
            className="input"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={150}
            placeholder="e.g. Mid-semester exams start on 12 March"
            required
            autoFocus
          />
        </div>
        <MarkdownEditor
          id="n-body"
          label="Notice"
          value={form.body}
          onChange={(body) => setForm((f) => ({ ...f, body }))}
          rows={6}
          maxLength={5000}
          required
        />
        <label className="switch">
          <input type="checkbox" checked={form.pinned} onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))} />
          <span className="small">Pin to the top of the notice board</span>
        </label>
        {!notice && (
          <label className="switch">
            <input type="checkbox" checked={form.notify} onChange={(e) => setForm((f) => ({ ...f, notify: e.target.checked }))} />
            <span className="small">Send a notification to every user</span>
          </label>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : notice ? 'Save changes' : 'Post notice'}
        </button>
      </div>
    </form>
  )
}

export default function AdminNotices() {
  useTitle('Manage notices')
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | notice
  const { data, loading, error, reload } = useApi(`/notices?page=${page}&limit=10`)

  function saved(message) {
    toast.success(message)
    setEditing(null)
    reload()
  }

  async function togglePin(notice) {
    try {
      await api.patch(`/notices/${notice._id}`, { pinned: !notice.pinned })
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function remove(notice) {
    if (!window.confirm(`Delete the notice "${notice.title}"?`)) return
    try {
      await api.del(`/notices/${notice._id}`)
      toast.success('Notice deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
        <p className="muted small spacer">Notices appear on the home page, the dashboard and the notice board.</p>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={17} /> New notice
        </button>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Megaphone} title="No notices yet">
            Post exam dates, deadlines or announcements for everyone.
          </EmptyState>
        </div>
      ) : (
        data && (
          <>
            <div className="card">
              {data.items.map((n) => (
                <div key={n._id} className={`notice ${n.pinned ? 'pinned' : ''}`}>
                  <div className="row">
                    <div className="spacer">
                      <div className="row" style={{ gap: 8 }}>
                        {n.pinned && (
                          <span className="badge badge-warning">
                            <Pin size={12} /> Pinned
                          </span>
                        )}
                        <h3>{n.title}</h3>
                      </div>
                      <div className="xs muted mt-1">
                        {n.author?.name ?? 'Staff'} · {formatDate(n.createdAt)}
                      </div>
                    </div>
                    <div className="row" style={{ gap: 4 }}>
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => togglePin(n)}>
                        {n.pinned ? <PinOff size={15} /> : <Pin size={15} />} {n.pinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEditing(n)}>
                        <Pencil size={15} /> Edit
                      </button>
                      <button type="button" className="btn btn-danger-ghost btn-icon" onClick={() => remove(n)} aria-label={`Delete ${n.title}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <Markdown className="mt-2 small">{n.body}</Markdown>
                </div>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'New notice' : 'Edit notice'} onClose={() => setEditing(null)} wide>
          <NoticeForm notice={editing === 'new' ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  )
}
