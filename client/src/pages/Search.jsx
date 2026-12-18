import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Search as SearchIcon, ArrowRight, BookOpen, ListChecks, MessagesSquare, MessageCircleQuestionMark, FileText } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import { SubjectIcon } from '../components/SubjectCard'
import ResourceItem from '../components/ResourceItem'
import { Loader, ErrorMessage, EmptyState, DifficultyBadge } from '../components/ui'
import { interviewTopic } from '../utils/constants'
import { plural } from '../utils/format'

function Group({ icon: Icon, title, count, more, children }) {
  return (
    <section className="search-group">
      <div className="group-head">
        <span className="group-icon tone-blue">
          <Icon size={18} />
        </span>
        <h2>{title}</h2>
        <span className="muted small">{count}</span>
        {more && (
          <Link to={more} className="home-more small" style={{ marginLeft: 'auto' }}>
            See all <ArrowRight size={14} />
          </Link>
        )}
      </div>
      <div className="card">{children}</div>
    </section>
  )
}

function SearchForm({ initial }) {
  const navigate = useNavigate()
  const [q, setQ] = useState(initial)
  return (
    <form
      className="hero-search search-page-form"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (q.trim().length >= 2) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
      }}
    >
      <SearchIcon size={20} className="muted" />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything..." aria-label="Search" maxLength={100} autoFocus={!initial} />
      <button type="submit" className="btn btn-primary">
        Search <ArrowRight size={16} />
      </button>
    </form>
  )
}

export default function Search() {
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  useTitle(q ? `Search: ${q}` : 'Search')
  const valid = q.length >= 2
  const { data, loading, error, reload } = useApi(valid ? `/search?q=${encodeURIComponent(q)}` : null)

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{valid ? <>Results for “{q}”</> : 'Search'}</h1>
          <p className="page-subtitle">Subjects, notes, papers, tutorials, quizzes, interview questions and doubts.</p>
        </div>
      </div>
      <SearchForm key={q} initial={q} />

      {!valid ? (
        <EmptyState icon={SearchIcon} title="What are you looking for?">
          Type at least 2 characters, for example “DBMS”, “Java” or “normalization”.
        </EmptyState>
      ) : loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : data.total === 0 ? (
        <EmptyState icon={SearchIcon} title="No results">
          Nothing matched “{q}”. Check the spelling or try a shorter word.
        </EmptyState>
      ) : (
        <div className="stack-lg mt-4">
          <p className="small muted">{plural(data.total, 'result')}</p>

          {data.subjects.length > 0 && (
            <Group icon={BookOpen} title="Subjects" count={data.subjects.length} more="/subjects">
              {data.subjects.map((s) => (
                <Link key={s._id} to={`/subjects/${s.slug}`} className="list-row">
                  <SubjectIcon subject={s} />
                  <div className="spacer">
                    <div className="bold">{s.name}</div>
                    {s.description && <div className="small muted clamp-2">{s.description}</div>}
                  </div>
                  <ArrowRight size={16} className="muted" />
                </Link>
              ))}
            </Group>
          )}

          {data.resources.length > 0 && (
            <Group icon={FileText} title="Notes, papers and tutorials" count={data.resources.length} more={`/library`}>
              {data.resources.map((r) => (
                <ResourceItem key={r._id} resource={r} showSubject />
              ))}
            </Group>
          )}

          {data.interview.length > 0 && (
            <Group icon={MessagesSquare} title="Interview questions" count={data.interview.length} more="/interview">
              {data.interview.map((iq) => (
                <Link key={iq._id} to={`/interview?topic=${iq.topic}`} className="list-row">
                  <div className="spacer">
                    <div className="bold">{iq.question}</div>
                    <div className="row mt-1" style={{ gap: 6 }}>
                      <DifficultyBadge level={iq.difficulty} />
                      <span className={`note-tag tone-${interviewTopic(iq.topic).tone}`}>{interviewTopic(iq.topic).short}</span>
                    </div>
                  </div>
                  <ArrowRight size={16} className="muted" />
                </Link>
              ))}
            </Group>
          )}

          {data.quizzes.length > 0 && (
            <Group icon={ListChecks} title="Quizzes" count={data.quizzes.length} more="/quizzes">
              {data.quizzes.map((quiz) => (
                <Link key={quiz._id} to={`/quizzes/${quiz._id}`} className="list-row">
                  <div className="spacer">
                    <div className="bold">{quiz.title}</div>
                    <div className="small muted">{quiz.subject?.name}</div>
                  </div>
                  <DifficultyBadge level={quiz.difficulty} />
                </Link>
              ))}
            </Group>
          )}

          {data.doubts.length > 0 && (
            <Group icon={MessageCircleQuestionMark} title="Doubts" count={data.doubts.length} more={`/doubts`}>
              {data.doubts.map((d) => (
                <Link key={d._id} to={`/doubts/${d._id}`} className="list-row">
                  <div className="spacer">
                    <div className="bold">{d.title}</div>
                    <div className="small muted">{plural(d.answerCount, 'answer')}</div>
                  </div>
                  <span className={`badge ${d.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
                    {d.status === 'resolved' ? 'Solved' : 'Open'}
                  </span>
                </Link>
              ))}
            </Group>
          )}

        </div>
      )}
    </>
  )
}
