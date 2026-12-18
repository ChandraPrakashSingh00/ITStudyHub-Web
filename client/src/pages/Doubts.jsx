import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Search, Plus, MessageCircleQuestionMark, CircleCheck } from 'lucide-react'
import { api, qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useDebounce } from '../hooks/useDebounce'
import { useTitle } from '../hooks/useTitle'
import Modal from '../components/Modal'
import DoubtForm from '../components/DoubtForm'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../components/ui'
import { plainText, timeAgo } from '../utils/format'

const STATUSES = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
]

export default function Doubts() {
  useTitle('Doubt forum')
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [asking, setAsking] = useState(false)
  const query = useDebounce(search.trim())

  const subjects = useApi('/subjects')
  const { data, loading, error, reload } = useApi(`/doubts${qs({ search: query, subject, status, page })}`)

  function openAsk() {
    if (!user) {
      navigate('/login', { state: { from: '/doubts' } })
      return
    }
    setAsking(true)
  }

  async function createDoubt(form) {
    const doubt = await api.post('/doubts', form)
    toast.success('Your doubt has been posted')
    navigate(`/doubts/${doubt._id}`)
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doubt forum</h1>
          <p className="page-subtitle">Ask questions and help others with theirs.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAsk}>
          <Plus size={18} /> Ask a doubt
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Search doubts..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search doubts"
          />
        </div>
        <select
          className="select"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by subject"
        >
          <option value="">All subjects</option>
          {subjects.data?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="segmented" role="group" aria-label="Status">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              className={status === s.value ? 'active' : ''}
              onClick={() => {
                setStatus(s.value)
                setPage(1)
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState
          icon={MessageCircleQuestionMark}
          title="No doubts here yet"
          action={
            <button type="button" className="btn btn-primary" onClick={openAsk}>
              Ask the first one
            </button>
          }
        >
          {query || subject || status ? 'Nothing matches these filters.' : 'Be the first to ask a question.'}
        </EmptyState>
      ) : (
        data && (
          <>
            <div className="card">
              {data.items.map((d) => (
                <Link key={d._id} to={`/doubts/${d._id}`} className="doubt-item">
                  <div className="row-nowrap">
                    <div className={`doubt-stats ${d.status === 'resolved' ? 'resolved' : ''}`}>
                      {d.status === 'resolved' && <CircleCheck size={14} />}
                      <strong>{d.answerCount}</strong>
                      {d.answerCount === 1 ? 'answer' : 'answers'}
                    </div>
                    <div className="spacer">
                      <div className="doubt-title">{d.title}</div>
                      <p className="doubt-excerpt clamp-2">{plainText(d.body)}</p>
                      <div className="meta">
                        {d.subject && <span className="badge badge-primary">{d.subject.name}</span>}
                        {d.tags.map((t) => (
                          <span key={t} className="tag">
                            #{t}
                          </span>
                        ))}
                        <span>
                          {d.author?.name ?? 'Deleted user'} · {timeAgo(d.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {asking && (
        <Modal title="Ask a doubt" onClose={() => setAsking(false)} wide>
          <DoubtForm subjects={subjects.data ?? []} onSubmit={createDoubt} onCancel={() => setAsking(false)} />
        </Modal>
      )}
    </>
  )
}
