import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bell, CheckCheck } from 'lucide-react'
import { api } from '../api/client'
import { useDismiss } from '../hooks/useDismiss'
import { NotificationIcon } from './NotificationIcon'
import { Loader } from './ui'
import { timeAgo } from '../utils/format'

const POLL_MS = 30000

export default function NotificationBell({ onNavigate }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(0)
  const [items, setItems] = useState(null)
  const ref = useDismiss(open, () => setOpen(false))

  // Unread count: on load, every 30 seconds, and when the tab gets focus again
  useEffect(() => {
    let active = true
    const load = () =>
      api.get('/notifications/unread-count').then(
        (r) => active && setCount(r.count),
        () => {}
      )
    load()
    const timer = setInterval(load, POLL_MS)
    window.addEventListener('focus', load)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', load)
    }
  }, [])

  async function toggle() {
    if (open) return setOpen(false)
    setOpen(true)
    setItems(null)
    try {
      const res = await api.get('/notifications?limit=8')
      setItems(res.items)
      setCount(res.unread)
    } catch {
      setItems([])
    }
  }

  function openNotification(n) {
    if (!n.read) {
      api.patch(`/notifications/${n._id}/read`).catch(() => {})
      setCount((c) => Math.max(c - 1, 0))
    }
    setOpen(false)
    onNavigate?.()
    if (n.link) navigate(n.link)
  }

  async function markAllRead() {
    try {
      await api.patch('/notifications/read-all')
      setCount(0)
      setItems((list) => list?.map((n) => ({ ...n, read: true })))
    } catch {
      // ignore: the count refreshes on the next poll
    }
  }

  return (
    <div className="dropdown" ref={ref}>
      <span className="icon-btn-wrap">
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={toggle}
          aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
          aria-expanded={open}
          title="Notifications"
        >
          <Bell size={19} />
        </button>
        {count > 0 && <span className="dot-count">{count > 99 ? '99+' : count}</span>}
      </span>

      {open && (
        <div className="dropdown-menu notif-panel" role="dialog" aria-label="Notifications">
          <div className="menu-head row">
            <span className="bold spacer">Notifications</span>
            {count > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead}>
                <CheckCheck size={15} /> Mark all read
              </button>
            )}
          </div>
          <div className="notif-list">
            {items === null ? (
              <Loader />
            ) : items.length === 0 ? (
              <p className="muted small" style={{ padding: '28px 16px', textAlign: 'center' }}>
                You are all caught up.
              </p>
            ) : (
              items.map((n) => (
                <button key={n._id} type="button" className={`notif ${n.read ? '' : 'unread'}`} onClick={() => openNotification(n)}>
                  <NotificationIcon type={n.type} />
                  <span className="spacer">
                    <span>{n.message}</span>
                    <span className="xs muted" style={{ display: 'block', marginTop: 2 }}>
                      {timeAgo(n.createdAt)}
                    </span>
                  </span>
                  {!n.read && <span className="notif-dot" aria-label="Unread" />}
                </button>
              ))
            )}
          </div>
          <Link
            to="/notifications"
            className="menu-item"
            style={{ justifyContent: 'center', borderTop: '1px solid var(--border)' }}
            onClick={() => {
              setOpen(false)
              onNavigate?.()
            }}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
