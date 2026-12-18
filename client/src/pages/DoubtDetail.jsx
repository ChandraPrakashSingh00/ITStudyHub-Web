import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ThumbsUp, CircleCheck, Pencil, Trash2, MessageCircleQuestionMark, Sparkles, LoaderCircle } from 'lucide-react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useConfig } from '../hooks/useConfig'
import { useToast } from '../hooks/useToast'
import { useTitle } from '../hooks/useTitle'
import Modal from '../components/Modal'
import DoubtForm from '../components/DoubtForm'
import Markdown from '../components/Markdown'
import MarkdownEditor from '../components/MarkdownEditor'
import ReportButton from '../components/ReportButton'
import { Loader, ErrorMessage, EmptyState, Avatar, RoleBadge } from '../components/ui'
import { timeAgo } from '../utils/format'
import { hasTier } from '../utils/plans'

function AuthorLine({ author, date, isAI }) {
  if (isAI) {
    return (
      <div className="row" style={{ gap: 10 }}>
        <span className="ai-avatar" aria-hidden="true">
          <Sparkles size={14} />
        </span>
        <span className="bold small">AI Helper</span>
        <span className="ai-badge">AI answer</span>
        <span className="xs muted">{timeAgo(date)}</span>
      </div>
    )
  }
  const name = author?.name ?? 'Deleted user'
  return (
    <div className="row" style={{ gap: 10 }}>
      <Avatar name={name} size="sm" />
      <span className="bold small">{name}</span>
      <RoleBadge role={author?.role} />
      <span className="xs muted">{timeAgo(date)}</span>
    </div>
  )
}

export default function DoubtDetail() {
  const { id } = useParams()
  const { user, isStaff } = useAuth()
  const { aiEnabled } = useConfig()
  const toast = useToast()
  const navigate = useNavigate()

  const { data: doubt, loading, error, reload, setData } = useApi(`/doubts/${id}`)
  const [editing, setEditing] = useState(false)
  const subjects = useApi(editing ? '/subjects' : null)
  const [answerText, setAnswerText] = useState('')
  const [posting, setPosting] = useState(false)
  const [askingAI, setAskingAI] = useState(false)
  useTitle(doubt?.title)

  if (loading) return <Loader />
  if (error?.status === 404) {
    return (
      <EmptyState
        icon={MessageCircleQuestionMark}
        title="This doubt does not exist"
        action={<Link to="/doubts" className="btn btn-primary">Back to forum</Link>}
      />
    )
  }
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!doubt) return null

  const isMine = (author) => Boolean(user && author && author._id === user._id)
  const canModifyDoubt = isMine(doubt.author) || isStaff
  const canAskAI = aiEnabled && canModifyDoubt && !doubt.aiAnswered

  // Accepted answer first, then most upvoted, then oldest
  const answers = [...doubt.answers].sort((a, b) => {
    if (a._id === doubt.acceptedAnswer) return -1
    if (b._id === doubt.acceptedAnswer) return 1
    return b.upvotes.length - a.upvotes.length || new Date(a.createdAt) - new Date(b.createdAt)
  })

  async function postAnswer(e) {
    e.preventDefault()
    if (!answerText.trim()) return
    setPosting(true)
    try {
      await api.post(`/doubts/${id}/answers`, { body: answerText })
      setAnswerText('')
      toast.success('Answer posted')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPosting(false)
    }
  }

  async function askAI() {
    setAskingAI(true)
    try {
      await api.post(`/doubts/${id}/ai-answer`)
      toast.success('The AI helper has answered')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAskingAI(false)
    }
  }

  async function toggleUpvote(answer) {
    try {
      const res = await api.post(`/doubts/${id}/answers/${answer._id}/upvote`)
      setData((d) => ({
        ...d,
        answers: d.answers.map((a) =>
          a._id === answer._id
            ? { ...a, upvotes: res.upvoted ? [...a.upvotes, user._id] : a.upvotes.filter((u) => u !== user._id) }
            : a
        ),
      }))
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function acceptAnswer(answer) {
    try {
      const res = await api.patch(`/doubts/${id}/answers/${answer._id}/accept`)
      setData((d) => ({ ...d, status: res.status, acceptedAnswer: res.acceptedAnswer }))
      toast.success(res.acceptedAnswer ? 'Marked as the accepted answer' : 'Answer un-accepted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function deleteAnswer(answer) {
    if (!window.confirm('Delete this answer?')) return
    try {
      await api.del(`/doubts/${id}/answers/${answer._id}`)
      toast.success('Answer deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function deleteDoubt() {
    if (!window.confirm('Delete this doubt and all its answers?')) return
    try {
      await api.del(`/doubts/${id}`)
      toast.success('Doubt deleted')
      navigate('/doubts')
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function saveEdit(form) {
    await api.patch(`/doubts/${id}`, form)
    toast.success('Doubt updated')
    setEditing(false)
    reload()
  }

  return (
    <div style={{ maxWidth: 860 }}>
      <Link to="/doubts" className="back-link">
        <ArrowLeft size={16} /> Doubt forum
      </Link>

      <div className="card">
        <div className="card-body stack" style={{ padding: 24 }}>
          <div className="row">
            {doubt.status === 'resolved' ? (
              <span className="badge badge-success">
                <CircleCheck size={12} /> Resolved
              </span>
            ) : (
              <span className="badge badge-warning">Open</span>
            )}
            {doubt.subject && (
              <Link to={`/subjects/${doubt.subject.slug}`} className="badge badge-primary">
                {doubt.subject.name}
              </Link>
            )}
            {doubt.tags.map((t) => (
              <span key={t} className="tag">
                #{t}
              </span>
            ))}
          </div>
          <h1 className="page-title">{doubt.title}</h1>
          <AuthorLine author={doubt.author} date={doubt.createdAt} />
          <Markdown className="mt-2">{doubt.body}</Markdown>
          <div className="row mt-2" style={{ gap: 8 }}>
            {canModifyDoubt && (
              <>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setEditing(true)}>
                  <Pencil size={14} /> Edit
                </button>
                <button type="button" className="btn btn-sm btn-danger-ghost" onClick={deleteDoubt}>
                  <Trash2 size={14} /> Delete
                </button>
              </>
            )}
            <ReportButton targetType="doubt" target={doubt._id} authorId={doubt.author?._id} />
          </div>
        </div>
      </div>

      {canAskAI && (
        <div className="ai-panel mt-4">
          <Sparkles size={22} color="var(--violet)" />
          <div className="spacer small">
            {askingAI ? (
              <span className="ai-thinking">
                <LoaderCircle className="spin" size={16} /> The AI helper is writing an answer...
              </span>
            ) : (
              <>
                <strong>Need a quick answer?</strong> The AI helper can explain this while you wait for classmates. It
                can make mistakes, so read it critically.
              </>
            )}
          </div>
          {hasTier(user, 'pro') ? (
            <button type="button" className="btn btn-primary" onClick={askAI} disabled={askingAI}>
              {askingAI ? 'Thinking...' : 'Ask AI'}
            </button>
          ) : (
            <Link to="/pricing" className="btn btn-primary" title="The AI helper is part of the Pro plan">
              Get Pro to ask AI
            </Link>
          )}
        </div>
      )}

      <h2 className="section-title mt-4 mb-3">
        {answers.length} {answers.length === 1 ? 'answer' : 'answers'}
      </h2>

      {answers.length > 0 && (
        <div className="card">
          {answers.map((a) => {
            const accepted = a._id === doubt.acceptedAnswer
            const upvoted = Boolean(user && a.upvotes.includes(user._id))
            const mine = isMine(a.author)
            const canDelete = a.isAI ? canModifyDoubt : mine || isStaff
            return (
              <div key={a._id} className={`answer ${accepted ? 'accepted' : ''} ${a.isAI ? 'ai' : ''}`}>
                <div className="row">
                  <AuthorLine author={a.author} date={a.createdAt} isAI={a.isAI} />
                  <span className="spacer" />
                  {accepted && (
                    <span className="badge badge-success">
                      <CircleCheck size={12} /> Accepted answer
                    </span>
                  )}
                </div>
                <Markdown className="mt-2">{a.body}</Markdown>
                <div className="row mt-3" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className={`btn btn-sm btn-secondary upvote ${upvoted ? 'active' : ''}`}
                    onClick={() => toggleUpvote(a)}
                    disabled={!user || mine}
                    title={!user ? 'Log in to upvote' : mine ? 'You cannot upvote your own answer' : 'Helpful'}
                    aria-pressed={upvoted}
                  >
                    <ThumbsUp size={14} /> {a.upvotes.length}
                  </button>
                  {canModifyDoubt && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => acceptAnswer(a)}>
                      <CircleCheck size={14} /> {accepted ? 'Un-accept' : 'Accept answer'}
                    </button>
                  )}
                  {canDelete && (
                    <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => deleteAnswer(a)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  )}
                  <ReportButton targetType="answer" target={a._id} authorId={a.author?._id} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="card mt-4">
        <div className="card-body">
          {user ? (
            <form className="form" onSubmit={postAnswer}>
              <MarkdownEditor
                id="answer"
                label="Your answer"
                rows={5}
                value={answerText}
                onChange={setAnswerText}
                placeholder="Share what you know. Be clear and kind. Use ``` for code."
                maxLength={5000}
                required
              />
              <div>
                <button type="submit" className="btn btn-primary" disabled={posting || !answerText.trim()}>
                  {posting ? 'Posting...' : 'Post answer'}
                </button>
              </div>
            </form>
          ) : (
            <div className="row">
              <span className="spacer muted">Log in to answer this doubt.</span>
              <Link to="/login" state={{ from: `/doubts/${id}` }} className="btn btn-primary">
                Log in
              </Link>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <Modal title="Edit doubt" onClose={() => setEditing(false)} wide>
          <DoubtForm
            initial={doubt}
            subjects={subjects.data ?? []}
            submitLabel="Save changes"
            onSubmit={saveEdit}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
    </div>
  )
}
