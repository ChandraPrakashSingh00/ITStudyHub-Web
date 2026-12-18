import { useState } from 'react'
import { Plus, Pencil, Trash2, MessagesSquare, Search } from 'lucide-react'
import { api, qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useDebounce } from '../../hooks/useDebounce'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import Modal from '../../components/Modal'
import MarkdownEditor from '../../components/MarkdownEditor'
import { Loader, ErrorMessage, EmptyState, Pagination, DifficultyBadge } from '../../components/ui'
import { DIFFICULTIES, INTERVIEW_TOPICS, interviewTopic } from '../../utils/constants'
import { plural } from '../../utils/format'
import { ACCESS_OPTIONS } from '../../utils/plans'
import { PlanBadge } from '../../components/PlanBadge'

function QuestionForm({ question, onSaved, onCancel }) {
  const [form, setForm] = useState({
    question: question?.question ?? '',
    answer: question?.answer ?? '',
    topic: question?.topic ?? INTERVIEW_TOPICS[0].value,
    difficulty: question?.difficulty ?? 'medium',
    tags: question?.tags?.join(', ') ?? '',
    access: question?.access ?? 'free',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (question) await api.patch(`/interview/${question._id}`, form)
      else await api.post('/interview', form)
      onSaved(question ? 'Question updated' : 'Question added')
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body form">
        <ErrorMessage error={error} />
        <div className="field">
          <label className="label" htmlFor="iq-question">Question</label>
          <input
            id="iq-question"
            className="input"
            value={form.question}
            onChange={set('question')}
            maxLength={300}
            placeholder="e.g. What is the difference between a process and a thread?"
            required
            autoFocus
          />
        </div>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="iq-topic">Topic</label>
            <select id="iq-topic" className="select" value={form.topic} onChange={set('topic')}>
              {INTERVIEW_TOPICS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="iq-difficulty">Difficulty</label>
            <select id="iq-difficulty" className="select" value={form.difficulty} onChange={set('difficulty')}>
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="iq-access">Access</label>
            <select id="iq-access" className="select" value={form.access} onChange={set('access')}>
              {ACCESS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <MarkdownEditor
          id="iq-answer"
          label="Model answer"
          value={form.answer}
          onChange={(answer) => setForm((f) => ({ ...f, answer }))}
          rows={9}
          maxLength={10000}
          placeholder="Keep it short: the key points a good answer should cover. Markdown and ```code``` work."
          required
        />
        <div className="field">
          <label className="label" htmlFor="iq-tags">
            Tags <span className="optional">(optional)</span>
          </label>
          <input id="iq-tags" className="input" value={form.tags} onChange={set('tags')} placeholder="os, threads" />
          <span className="hint">Comma separated, up to 5</span>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : question ? 'Save changes' : 'Add question'}
        </button>
      </div>
    </form>
  )
}

export default function AdminInterview() {
  useTitle('Manage interview questions')
  const toast = useToast()
  const [topic, setTopic] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | question
  const query = useDebounce(search.trim())
  const { data, loading, error, reload } = useApi(`/interview${qs({ topic, search: query, page, limit: 15 })}`)

  function saved(message) {
    toast.success(message)
    setEditing(null)
    reload()
  }

  async function remove(q) {
    if (!window.confirm(`Delete this question?\n\n${q.question}`)) return
    try {
      await api.del(`/interview/${q._id}`)
      toast.success('Question deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search questions"
          />
        </div>
        <select
          className="select"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by topic"
        >
          <option value="">All topics</option>
          {INTERVIEW_TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={17} /> New question
        </button>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={MessagesSquare} title="No questions found">
            Add common interview questions with short model answers.
          </EmptyState>
        </div>
      ) : (
        data && (
          <>
            <p className="small muted mb-3">{plural(data.total, 'question')}</p>
            <div className="card">
              {data.items.map((q) => (
                <div key={q._id} className="list-row">
                  <div className="spacer">
                    <div className="bold">{q.question}</div>
                    <div className="row mt-1" style={{ gap: 6 }}>
                      <span className={`note-tag tone-${interviewTopic(q.topic).tone}`}>{interviewTopic(q.topic).short}</span>
                      <DifficultyBadge level={q.difficulty} />
                      <PlanBadge tier={q.access} />
                      {q.tags.map((t) => (
                        <span key={t} className="xs muted">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm btn-ghost btn-icon" onClick={() => setEditing(q)} aria-label="Edit question">
                    <Pencil size={16} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger-ghost btn-icon" onClick={() => remove(q)} aria-label="Delete question">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'New interview question' : 'Edit interview question'} onClose={() => setEditing(null)} wide>
          <QuestionForm question={editing === 'new' ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  )
}
