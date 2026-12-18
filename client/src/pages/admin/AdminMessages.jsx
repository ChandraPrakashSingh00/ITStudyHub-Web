import { useState } from 'react'
import { Inbox, Mail, MailOpen, Trash2, Reply } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, Pagination, RoleBadge } from '../../components/ui'
import { formatDate } from '../../utils/format'

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'new', label: 'Unread' },
  { value: 'read', label: 'Read' },
]

export default function AdminMessages() {
  useTitle('Messages')
  const toast = useToast()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState(null)
  const { data, loading, error, reload, setData } = useApi(`/contact?page=${page}${status ? `&status=${status}` : ''}`)

  async function setRead(msg, read) {
    try {
      await api.patch(`/contact/${msg._id}`, { status: read ? 'read' : 'new' })
      setData((d) => ({
        ...d,
        unread: d.unread + (msg.status === 'new' && read ? -1 : msg.status === 'read' && !read ? 1 : 0),
        items: d.items.map((m) => (m._id === msg._id ? { ...m, status: read ? 'read' : 'new' } : m)),
      }))
    } catch (err) {
      toast.error(err.message)
    }
  }

  function open(msg) {
    const next = openId === msg._id ? null : msg._id
    setOpenId(next)
    if (next && msg.status === 'new') setRead(msg, true)
  }

  async function remove(msg) {
    if (!window.confirm(`Delete the message from ${msg.name}?`)) return
    try {
      await api.del(`/contact/${msg._id}`)
      toast.success('Message deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
        <div className="chip-row spacer" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={`chip ${status === f.value ? 'active' : ''}`}
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value)
                setPage(1)
              }}
            >
              {f.label}
              {f.value === 'new' && data?.unread > 0 && <span className="count">{data.unread}</span>}
            </button>
          ))}
        </div>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Inbox} title={status === 'new' ? 'No unread messages' : 'No messages yet'}>
            Messages sent from the Contact page show up here.
          </EmptyState>
        </div>
      ) : (
        data && (
          <>
            <div className="card">
              {data.items.map((m) => (
                <div key={m._id} className={`message-row ${m.status === 'new' ? 'unread' : ''}`}>
                  <button type="button" className="message-head" onClick={() => open(m)} aria-expanded={openId === m._id}>
                    {m.status === 'new' ? <Mail size={17} className="message-icon" /> : <MailOpen size={17} className="muted" />}
                    <span className="spacer">
                      <span className="message-subject">
                        {m.priority && <span className="badge plan-badge plan-premium">Priority</span>} {m.subject}
                      </span>
                      <span className="xs muted">
                        {m.name} · {m.email}
                      </span>
                    </span>
                    {m.user && <RoleBadge role={m.user.role} />}
                    <span className="xs muted">{formatDate(m.createdAt)}</span>
                  </button>
                  {openId === m._id && (
                    <div className="message-body">
                      <p>{m.message}</p>
                      <div className="row mt-3">
                        <a className="btn btn-sm btn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>
                          <Reply size={15} /> Reply by email
                        </a>
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setRead(m, m.status !== 'read')}>
                          Mark as {m.status === 'read' ? 'unread' : 'read'}
                        </button>
                        <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => remove(m)}>
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}
    </>
  )
}
