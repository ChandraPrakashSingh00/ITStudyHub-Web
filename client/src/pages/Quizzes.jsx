import { useState } from 'react'
import { ListChecks } from 'lucide-react'
import { qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import QuizCard from '../components/QuizCard'
import { Loader, ErrorMessage, EmptyState } from '../components/ui'
import { DIFFICULTIES } from '../utils/constants'

export default function Quizzes() {
  useTitle('Quizzes')
  const [subject, setSubject] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const subjects = useApi('/subjects')
  const { data: quizzes, loading, error, reload } = useApi(`/quizzes${qs({ subject, difficulty })}`)

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quizzes</h1>
          <p className="page-subtitle">Test yourself and get instant results with explanations.</p>
        </div>
      </div>

      <div className="toolbar">
        <select className="select" value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Filter by subject">
          <option value="">All subjects</option>
          {subjects.data?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="segmented" role="group" aria-label="Difficulty">
          <button type="button" className={difficulty === '' ? 'active' : ''} onClick={() => setDifficulty('')}>
            All
          </button>
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              type="button"
              className={difficulty === d.value ? 'active' : ''}
              onClick={() => setDifficulty(d.value)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : quizzes?.length === 0 ? (
        <EmptyState icon={ListChecks} title="No quizzes found">
          {subject || difficulty ? 'Try removing a filter.' : 'Quizzes will appear here once they are added.'}
        </EmptyState>
      ) : (
        <div className="grid grid-cards">
          {quizzes?.map((q) => (
            <QuizCard key={q._id} quiz={q} />
          ))}
        </div>
      )}
    </>
  )
}
