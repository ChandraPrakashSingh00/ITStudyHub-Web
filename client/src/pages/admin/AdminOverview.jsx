import { Link } from 'react-router'
import { Users, BookOpen, FileText, ListChecks, MessageCircleQuestionMark, MessageSquare, ArrowRight, Megaphone, Flag, MessagesSquare, Inbox, CreditCard } from 'lucide-react'
import { useApi } from '../../hooks/useApi'
import { useTitle } from '../../hooks/useTitle'
import { useAuth } from '../../hooks/useAuth'
import { Loader, ErrorMessage, Avatar, RoleBadge } from '../../components/ui'
import { formatDate, plural } from '../../utils/format'

function Stat({ icon: Icon, tint, value, label, detail, to }) {
  return (
    <Link to={to} className="card card-link stat-card">
      <div className={`stat-icon ${tint}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {detail && <div className="xs muted mt-1">{detail}</div>}
      </div>
    </Link>
  )
}

export default function AdminOverview() {
  useTitle('Admin')
  const { isAdmin } = useAuth()
  const { data: s, loading, error, reload } = useApi('/admin/stats')

  if (loading) return <Loader />
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!s) return null

  return (
    <div className="stack-lg">
      <div className="grid grid-stats">
        <Stat
          icon={Users}
          tint="tint-primary"
          value={s.users.students}
          label="Students"
          detail={`${plural(s.users.teachers, 'teacher')} · ${plural(s.users.admins, 'admin')}`}
          to={isAdmin ? '/admin/users' : '/admin/analytics'}
        />
        <Stat icon={BookOpen} tint="tint-violet" value={s.subjects} label="Subjects" to="/admin/subjects" />
        <Stat
          icon={FileText}
          tint="tint-success"
          value={s.resources.total}
          label="Resources"
          detail={`${plural(s.resources.notes, 'note')} · ${plural(s.resources.paper, 'paper')} · ${plural(s.resources.tutorial, 'tutorial')}`}
          to="/admin/resources"
        />
        <Stat
          icon={ListChecks}
          tint="tint-warning"
          value={s.quizzes.total}
          label="Quizzes"
          detail={plural(s.quizzes.attempts, 'attempt')}
          to="/admin/quizzes"
        />
        <Stat
          icon={MessageCircleQuestionMark}
          tint="tint-info"
          value={s.doubts.total}
          label="Doubts"
          detail={`${s.doubts.open} open · ${s.doubts.resolved} resolved`}
          to="/doubts"
        />
        <Stat icon={MessageSquare} tint="tint-success" value={s.answers} label="Answers" to="/doubts" />
        <Stat icon={Megaphone} tint="tint-warning" value={s.notices} label="Notices" to="/admin/notices" />
        <Stat icon={MessagesSquare} tint="tint-primary" value={s.interviewQuestions} label="Interview questions" to="/admin/interview" />
        <Stat
          icon={Inbox}
          tint="tint-info"
          value={s.messages.new}
          label="Unread messages"
          detail={s.messages.new ? 'From the Contact page' : 'Inbox is clear'}
          to="/admin/messages"
        />
        <Stat
          icon={CreditCard}
          tint="tint-success"
          value={s.subscribers}
          label="Paid subscribers"
          detail="Students on Pro or Premium"
          to={isAdmin ? '/admin/payments' : '/admin'}
        />
        <Stat
          icon={Flag}
          tint="tint-danger"
          value={s.reports.open}
          label="Open reports"
          detail={s.reports.open ? 'Need review' : 'All clear'}
          to="/admin/reports"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Newest users</h2>
          {isAdmin && (
            <Link to="/admin/users" className="small">
              All users <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
            </Link>
          )}
        </div>
        {s.recentUsers.map((u) => (
          <div key={u._id} className="list-row">
            <Avatar name={u.name} size="sm" />
            <div className="spacer">
              <div className="small bold">{u.name}</div>
              <div className="xs muted">{u.email}</div>
            </div>
            {u.role === 'student' ? <span className="badge">Student</span> : <RoleBadge role={u.role} />}
            <span className="xs muted">{formatDate(u.createdAt)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
