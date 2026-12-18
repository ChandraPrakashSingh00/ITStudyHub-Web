import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { LayoutDashboard, ChartLine, BookOpen, FileText, ListChecks, Users, Megaphone, Flag, MessagesSquare, Inbox, Tag, CreditCard } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { Loader } from '../../components/ui'

const TABS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Analytics', icon: ChartLine },
  { to: '/admin/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/admin/resources', label: 'Resources', icon: FileText },
  { to: '/admin/quizzes', label: 'Quizzes', icon: ListChecks },
  { to: '/admin/interview', label: 'Interview', icon: MessagesSquare },
  { to: '/admin/notices', label: 'Notices', icon: Megaphone },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
  { to: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
  { to: '/admin/plans', label: 'Plans', icon: Tag, adminOnly: true },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard, adminOnly: true },
]

export default function AdminLayout() {
  const { isAdmin } = useAuth()
  const { pathname } = useLocation()
  const tabsRef = useRef(null)

  // On narrow screens the tab row scrolls sideways: keep the open section's tab in view
  useEffect(() => {
    const nav = tabsRef.current
    const active = nav?.querySelector('.tab.active')
    if (!active || nav.scrollWidth <= nav.clientWidth) return
    const n = nav.getBoundingClientRect()
    const a = active.getBoundingClientRect()
    nav.scrollTo({ left: nav.scrollLeft + a.left - n.left - (n.width - a.width) / 2, behavior: 'smooth' })
  }, [pathname])

  return (
    <>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-title">{isAdmin ? 'Admin panel' : 'Teacher panel'}</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Manage subjects, study material, quizzes, interview questions, plans, payments, messages and users.'
              : 'Manage subjects, study material, quizzes and interview questions, and review reports.'}
          </p>
        </div>
      </div>
      <nav className="tabs tabs-wrap" aria-label="Admin sections" ref={tabsRef}>
        {TABS.filter((t) => isAdmin || !t.adminOnly).map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </>
  )
}
