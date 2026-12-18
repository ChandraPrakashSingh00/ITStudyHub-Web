import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { api, qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useToast } from '../hooks/useToast'
import { useTitle } from '../hooks/useTitle'
import { NotificationIcon } from '../components/NotificationIcon'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../components/ui'
import { timeAgo } from '../utils/format'

export default function Notifications() {
  useTitle('Notifications')
  const navigate = useNavigate()
  const toast = useToast()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [page, setPage] = useState(1)
  const { data, loading, error, reload, setData } = useApi(
    `/notifications${qs({ unread: unreadOnly ? 'true' : '', page, limit: 20 })}`
  )

  function open(n) {
    if (!n.read) {
      api.patch(`/notifications/${n._id}/read`).catch(() => {})
      setData((d) => ({ ...d, unread: Math.max(d.unread - 1, 0), items: d.items.map((x) => (x._id === n._id ? { ...x, read: true } : x)) }))
    }
    if (n.link) navigate(n.link)
  }

  async function markAll() {
    try {
      await api.patch('/notifications/read-all')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function clearRead() {
    if (!window.confirm('Delete all read notifications?')) return
    try {
      const res = await api.del('/notifications')
      toast.success(`${res.deleted} deleted`)
      setPage(1)
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Answers to your doubts, upvotes, accepted answers and new notices.</p>
        </div>
        <div className="row">
          {data?.unread > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={markAll}>
              <CheckCheck size={15} /> Mark all read
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearRead}>
            <Trash2 size={15} /> Clear read
          </button>
        </div>
      </div>

      <div className="segmented mb-3">
        <button type="button" className={!unreadOnly ? 'active' : ''} onClick={() => { setUnreadOnly(false); setPage(1) }}>
          All
        </button>
        <button type="button" className={unreadOnly ? 'active' : ''} onClick={() => { setUnreadOnly(true); setPage(1) }}>
          Unread {data?.unread ? `(${data.unread})` : ''}
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Bell} title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}>
            When someone answers your doubt or a teacher posts a notice, it shows up here.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="card">
            {data.items.map((n) => (
              <button key={n._id} type="button" className={`notif ${n.read ? '' : 'unread'}`} onClick={() => open(n)}>
                <NotificationIcon type={n.type} />
                <span className="spacer">
                  <span>{n.message}</span>
                  <span className="xs muted" style={{ display: 'block', marginTop: 2 }}>
                    {timeAgo(n.createdAt)}
                  </span>
                </span>
                {!n.read && <span className="notif-dot" aria-label="Unread" />}
              </button>
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  )
}
