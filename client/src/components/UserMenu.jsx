import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronDown, User, Bookmark, Trophy, Bell, Megaphone, LogOut, LayoutDashboard, ShieldCheck, CreditCard } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useDismiss } from '../hooks/useDismiss'
import { Avatar, RoleBadge } from './ui'
import { PlanBadge } from './PlanBadge'

const ITEMS = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/saved', label: 'Saved resources', icon: Bookmark },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/notices', label: 'Notice board', icon: Megaphone },
]

export default function UserMenu({ onNavigate }) {
  const { user, logout, isAdmin, isStaff } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))

  const close = () => {
    setOpen(false)
    onNavigate?.()
  }

  function handleLogout() {
    logout()
    close()
    navigate('/')
  }

  return (
    <div className="dropdown" ref={ref}>
      <button type="button" className="user-chip" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" style={{ background: 'none', cursor: 'pointer' }}>
        <Avatar name={user.name} size="sm" />
        {user.name.split(' ')[0]}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="dropdown-menu" role="menu">
          <div className="menu-head">
            <div className="bold small">{user.name}</div>
            <div className="xs muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
            {user.role !== 'student' ? (
              <div className="mt-1">
                <RoleBadge role={user.role} />
              </div>
            ) : (
              user.planTier !== 'free' && (
                <div className="mt-1">
                  <PlanBadge tier={user.planTier} />
                </div>
              )
            )}
          </div>
          <Link to="/dashboard" className="menu-item" role="menuitem" onClick={close}>
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          {!isStaff && (
            <Link to="/billing" className="menu-item" role="menuitem" onClick={close}>
              <CreditCard size={16} /> {user.planTier === 'free' ? 'Upgrade plan' : 'My plan'}
            </Link>
          )}
          {isStaff && (
            <Link to="/admin" className="menu-item" role="menuitem" onClick={close}>
              <ShieldCheck size={16} /> {isAdmin ? 'Admin panel' : 'Manage content'}
            </Link>
          )}
          <div className="menu-sep" />
          {ITEMS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="menu-item" role="menuitem" onClick={close}>
              <Icon size={16} /> {label}
            </Link>
          ))}
          <div className="menu-sep" />
          <button type="button" className="menu-item danger" role="menuitem" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  )
}
