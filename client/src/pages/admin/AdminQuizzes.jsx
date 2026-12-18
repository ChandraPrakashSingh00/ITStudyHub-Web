import { Link } from 'react-router'
import { Plus, Pencil, Trash2, ListChecks } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, DifficultyBadge } from '../../components/ui'
import { formatDate, plural } from '../../utils/format'

export default function AdminQuizzes() {
  useTitle('Manage quizzes')
  const toast = useToast()
  const { data: quizzes, loading, error, reload } = useApi('/quizzes')

  async function remove(quiz) {
    if (!window.confirm(`Delete "${quiz.title}"? All attempts of this quiz will also be deleted.`)) return
    try {
      await api.del(`/quizzes/${quiz._id}`)
      toast.success('Quiz deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
        <span className="spacer muted small">{quizzes ? plural(quizzes.length, 'quiz', 'quizzes') : ''}</span>
        <Link to="/admin/quizzes/new" className="btn btn-primary">
          <Plus size={17} /> Create quiz
        </Link>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : quizzes?.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No quizzes yet"
          action={
            <Link to="/admin/quizzes/new" className="btn btn-primary">
              Create the first quiz
            </Link>
          }
        />
      ) : (
        quizzes && (
          <div className="card table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Subject</th>
                  <th>Difficulty</th>
                  <th className="num">Questions</th>
                  <th>Created</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {quizzes.map((q) => (
                  <tr key={q._id}>
                    <td>
                      <div className="bold">{q.title}</div>
                      {q.durationMinutes && <div className="xs muted">{q.durationMinutes} min</div>}
                    </td>
                    <td className="small">{q.subject?.name}</td>
                    <td>
                      <DifficultyBadge level={q.difficulty} />
                    </td>
                    <td className="num">{q.questionCount}</td>
                    <td className="small muted">{formatDate(q.createdAt)}</td>
                    <td>
                      <div className="actions">
                        <Link to={`/admin/quizzes/${q._id}/edit`} className="btn btn-ghost btn-icon" aria-label={`Edit ${q.title}`}>
                          <Pencil size={16} />
                        </Link>
                        <button type="button" className="btn btn-danger-ghost btn-icon" onClick={() => remove(q)} aria-label={`Delete ${q.title}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  )
}
