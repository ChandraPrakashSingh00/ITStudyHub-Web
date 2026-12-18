import { Link } from 'react-router'
import { Sparkles, ArrowRight, ListChecks } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useCompleted } from '../hooks/useCompleted'
import ResourceItem from './ResourceItem'
import { Loader, ProgressBar, DifficultyBadge } from './ui'
import { plural } from '../utils/format'

// "Recommended for you": subjects to continue, unread resources and quizzes to try
export default function Recommendations({ title = 'Recommended for you' }) {
  const { user } = useAuth()
  const { data, loading } = useApi(`/recommendations?u=${user._id}`)
  const { completed, toggle } = useCompleted()

  if (loading) return <Loader />
  if (!data) return null
  if (!data.continue.length && !data.resources.length && !data.quizzes.length) return null

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="row" style={{ gap: 8 }}>
          <Sparkles size={18} color="var(--violet)" /> {title}
        </h2>
        {!user.semester && (
          <Link to="/profile" className="small">
            Add your semester for better picks
          </Link>
        )}
      </div>

      {data.continue.length > 0 && (
        <div className="card-body" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="small bold muted mb-3">Continue studying</div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {data.continue.map((c) => (
              <Link key={c.subject._id} to={`/subjects/${c.subject.slug}`} className="card card-link card-body" style={{ padding: 14 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="bold small">{c.subject.name}</span>
                  <span className="xs muted">{c.percentage}%</span>
                </div>
                <div className="mt-2">
                  <ProgressBar value={c.percentage} label={`${c.subject.name} progress`} />
                </div>
                <div className="xs muted mt-2">
                  {c.completed} of {plural(c.total, 'resource')} done
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {data.resources.map((r) => (
        <ResourceItem key={r._id} resource={r} showSubject note={r.reason} completed={completed.has(r._id)} onToggle={toggle} />
      ))}

      {data.quizzes.length > 0 && (
        <div style={{ borderTop: '1px solid var(--border)' }}>
          {data.quizzes.map((q) => (
            <Link key={q._id} to={`/quizzes/${q._id}`} className="list-row">
              <div className="resource-icon tint-violet">
                <ListChecks size={20} />
              </div>
              <div className="spacer">
                <div className="bold small">{q.title}</div>
                <div className="meta mt-1">
                  {q.subject && <span>{q.subject.name}</span>}
                  <span>{plural(q.questionCount, 'question')}</span>
                  <DifficultyBadge level={q.difficulty} />
                  <span className="badge badge-primary">{q.reason}</span>
                </div>
              </div>
              <span className="btn btn-sm btn-secondary">
                Start <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
