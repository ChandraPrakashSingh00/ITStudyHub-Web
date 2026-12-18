import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ListChecks, FileText, BookOpen } from 'lucide-react'
import { qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import { useCompleted } from '../hooks/useCompleted'
import ResourceItem from '../components/ResourceItem'
import QuizCard from '../components/QuizCard'
import { SubjectIcon } from '../components/SubjectCard'
import { Loader, ErrorMessage, EmptyState, Pagination, ProgressBar } from '../components/ui'
import { RESOURCE_TYPES } from '../utils/constants'
import { plural } from '../utils/format'

const TABS = [...RESOURCE_TYPES.map((t) => ({ key: t.value, label: t.plural })), { key: 'quizzes', label: 'Quizzes' }]

export default function SubjectDetail() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'notes'
  const [page, setPage] = useState(1)

  const { data: subject, loading, error, reload } = useApi(`/subjects/${slug}`)
  useTitle(subject?.name)

  const isQuizTab = tab === 'quizzes'
  const resources = useApi(
    subject && !isQuizTab ? `/resources${qs({ subject: subject._id, type: tab, page, limit: 10 })}` : null
  )
  const quizzes = useApi(subject && isQuizTab ? `/quizzes${qs({ subject: subject._id })}` : null)
  const { enabled, completed, toggle } = useCompleted(subject?._id)

  if (loading) return <Loader />
  if (error?.status === 404) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Subject not found"
        action={<Link to="/subjects" className="btn btn-primary">See all subjects</Link>}
      />
    )
  }
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!subject) return null

  const { counts } = subject
  const totalResources = counts.notes + counts.paper + counts.tutorial
  const done = completed.size
  const percent = totalResources ? Math.round((done / totalResources) * 100) : 0

  function selectTab(key) {
    setParams({ tab: key }, { replace: true })
    setPage(1)
  }

  return (
    <>
      <Link to="/subjects" className="back-link">
        <ArrowLeft size={16} /> All subjects
      </Link>

      <div className="subject-hero">
        <SubjectIcon subject={subject} large />
        <div className="spacer">
          <div className="row">
            <h1>{subject.name}</h1>
            {subject.code && <span className="badge badge-primary">{subject.code}</span>}
          </div>
          {subject.description && <p>{subject.description}</p>}
          <div className="meta mt-2">
            <span>
              <FileText size={14} /> {plural(totalResources, 'resource')}
            </span>
            <span>
              <ListChecks size={14} /> {plural(counts.quizzes, 'quiz', 'quizzes')}
            </span>
            {subject.semester && <span>Semester {subject.semester}</span>}
          </div>
        </div>
      </div>

      {enabled && totalResources > 0 && (
        <div className="card progress-card">
          <div className="bold small">Your progress</div>
          <div className="spacer">
            <ProgressBar value={percent} success={percent === 100} label="Subject progress" />
          </div>
          <div className="small muted">
            {done}/{totalResources} done · {percent}%
          </div>
        </div>
      )}

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => selectTab(t.key)}
          >
            {t.label}
            <span className="count">{t.key === 'quizzes' ? counts.quizzes : counts[t.key]}</span>
          </button>
        ))}
      </div>

      {isQuizTab ? (
        <>
          <ErrorMessage error={quizzes.error} onRetry={quizzes.reload} />
          {quizzes.loading ? (
            <Loader />
          ) : quizzes.data?.length === 0 ? (
            <EmptyState icon={ListChecks} title="No quizzes yet">
              Quizzes for this subject will appear here.
            </EmptyState>
          ) : (
            <div className="grid grid-cards">
              {quizzes.data?.map((q) => (
                <QuizCard key={q._id} quiz={q} />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <ErrorMessage error={resources.error} onRetry={resources.reload} />
          {resources.loading ? (
            <Loader />
          ) : resources.data?.items.length === 0 ? (
            <EmptyState icon={FileText} title={`No ${TABS.find((t) => t.key === tab).label.toLowerCase()} yet`}>
              Check back soon, new material is added regularly.
            </EmptyState>
          ) : (
            resources.data && (
              <>
                <div className="card">
                  {resources.data.items.map((r) => (
                    <ResourceItem
                      key={r._id}
                      resource={r}
                      completed={completed.has(r._id)}
                      onToggle={enabled ? toggle : undefined}
                    />
                  ))}
                </div>
                <Pagination page={resources.data.page} pages={resources.data.pages} onChange={setPage} />
              </>
            )
          )}
        </>
      )}
    </>
  )
}
