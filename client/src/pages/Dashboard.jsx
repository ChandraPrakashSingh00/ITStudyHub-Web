import { Link } from 'react-router'
import { Target, CircleCheck, ListChecks, Trophy, BookOpen, ArrowRight, Flame, Award } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, ProgressBar } from '../components/ui'
import BadgeIcon from '../components/BadgeIcon'
import Recommendations from '../components/Recommendations'
import NoticeWidget from '../components/NoticeWidget'
import { plural, timeAgo } from '../utils/format'

function StatCard({ icon: Icon, tint, value, label, to }) {
  const content = (
    <>
      <div className={`stat-icon ${tint}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </>
  )
  return to ? (
    <Link to={to} className="card card-link stat-card">
      {content}
    </Link>
  ) : (
    <div className="card stat-card">{content}</div>
  )
}

function scoreBadge(pct) {
  if (pct >= 80) return 'badge-success'
  if (pct >= 50) return 'badge-warning'
  return 'badge-danger'
}

function Badges({ badges }) {
  const earned = badges.filter((b) => b.earned).length
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="row" style={{ gap: 8 }}>
          <Award size={18} color="var(--warning)" /> Badges
        </h2>
        <span className="small muted">
          {earned} of {badges.length} earned
        </span>
      </div>
      <div className="badge-grid">
        {badges.map((b) => (
          <div key={b.id} className={`badge-tile ${b.earned ? 'earned' : 'locked'}`} title={b.description}>
            <span className="badge-medal">
              <BadgeIcon name={b.icon} />
            </span>
            <span className="badge-name">{b.name}</span>
            <span className="badge-desc">{b.description}</span>
            {!b.earned && b.goal > 1 && (
              <span className="xs muted">
                {b.progress}/{b.goal}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard() {
  useTitle('My dashboard')
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(`/progress/me?u=${user._id}`)

  if (loading) return <Loader />
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!data) return null

  const { resources, subjects, quizzes, streak, points, badges } = data
  const started = subjects.filter((s) => s.completed > 0)

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Hi, {user.name.split(' ')[0]}</h1>
          <p className="page-subtitle">
            {streak.current > 0
              ? `You are on a ${plural(streak.current, 'day')} streak. Study today to keep it going!`
              : 'Here is how your studies are going. Study today to start a streak!'}
          </p>
        </div>
        <Link to="/subjects" className="btn btn-primary">
          Continue studying <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-stats">
        <StatCard
          icon={Flame}
          tint="tint-danger"
          value={plural(streak.current, 'day')}
          label={`Current streak · best ${streak.longest}`}
        />
        <StatCard
          icon={Trophy}
          tint="tint-warning"
          value={points.total}
          label={`Points · ${points.thisWeek} this week`}
          to="/leaderboard"
        />
        <StatCard
          icon={Target}
          tint="tint-primary"
          value={`${resources.percentage}%`}
          label={`Completed · ${resources.completed}/${resources.total} resources`}
        />
        <StatCard
          icon={ListChecks}
          tint="tint-violet"
          value={quizzes.attempts ? `${quizzes.averagePercentage}%` : '-'}
          label={`Quiz average · ${plural(quizzes.attempts, 'attempt')}`}
        />
      </div>

      <Recommendations />

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2>Progress by subject</h2>
            <span className="small muted">
              {started.length} of {subjects.length} started
            </span>
          </div>
          {subjects.length === 0 ? (
            <EmptyState icon={BookOpen} title="No study material yet">
              Once resources are added, your progress shows up here.
            </EmptyState>
          ) : (
            subjects.map((s) => (
              <Link key={s.subject._id} to={`/subjects/${s.subject.slug}`} className="subject-progress">
                <div className="subject-progress-head">
                  <span className="bold">{s.subject.name}</span>
                  <span className="muted">
                    {s.completed}/{s.total} · {s.percentage}%
                  </span>
                </div>
                <ProgressBar value={s.percentage} success={s.percentage === 100} label={`${s.subject.name} progress`} />
              </Link>
            ))
          )}
        </div>

        <div className="stack-lg">
          <NoticeWidget limit={2} />

          <div className="card">
            <div className="card-header">
              <h2>Best quiz scores</h2>
              <Link to="/quizzes" className="small">
                All quizzes
              </Link>
            </div>
            {quizzes.best.length === 0 ? (
              <EmptyState
                icon={ListChecks}
                title="No quizzes taken yet"
                action={
                  <Link to="/quizzes" className="btn btn-primary btn-sm">
                    Take a quiz
                  </Link>
                }
              />
            ) : (
              quizzes.best.map((b) => (
                <Link key={b.quiz._id} to={`/quizzes/${b.quiz._id}`} className="list-row">
                  <div className="spacer">
                    <div className="bold small">{b.quiz.title}</div>
                    <div className="xs muted">
                      {plural(b.attempts, 'attempt')} · last {timeAgo(b.lastAttemptAt)}
                    </div>
                  </div>
                  <span className={`badge ${scoreBadge(b.bestPercentage)}`}>{b.bestPercentage}%</span>
                </Link>
              ))
            )}
          </div>

          {quizzes.recent.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2>Recent attempts</h2>
              </div>
              {quizzes.recent.map((a) => (
                <div key={a._id} className="list-row">
                  <div className="spacer">
                    <div className="small bold">{a.quiz?.title ?? 'Deleted quiz'}</div>
                    <div className="xs muted">{timeAgo(a.createdAt)}</div>
                  </div>
                  <span className="small muted">
                    {a.score}/{a.total}
                  </span>
                  <span className={`badge ${scoreBadge(a.percentage)}`}>{a.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Badges badges={badges} />

      <p className="small muted" style={{ textAlign: 'center' }}>
        <CircleCheck size={14} style={{ verticalAlign: '-2px' }} /> Completing resources, taking quizzes and answering doubts
        all count towards your streak and points.
      </p>
    </div>
  )
}
