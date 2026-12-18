import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Search, MessagesSquare, ChevronDown, Lightbulb } from 'lucide-react'
import { qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useDebounce } from '../hooks/useDebounce'
import { useTitle } from '../hooks/useTitle'
import PageBanner from '../components/PageBanner'
import Markdown from '../components/Markdown'
import { Loader, ErrorMessage, EmptyState, Pagination, DifficultyBadge } from '../components/ui'
import { DIFFICULTIES, INTERVIEW_TOPICS, interviewTopic } from '../utils/constants'
import { plural } from '../utils/format'
import { PlanBadge, UpgradeCard } from '../components/PlanBadge'

function QuestionItem({ item, number, open, onToggle, showTopic }) {
  const topic = interviewTopic(item.topic)
  return (
    <div className={`qa ${open ? 'open' : ''}`}>
      <button type="button" className="qa-question" onClick={onToggle} aria-expanded={open}>
        <span className="qa-num">{number}</span>
        <span className="qa-text">
          {item.question}
          <span className="qa-meta">
            <DifficultyBadge level={item.difficulty} />
            <PlanBadge tier={item.access} locked={item.locked} />
            {showTopic && <span className={`note-tag tone-${topic.tone}`}>{topic.short}</span>}
            {item.tags.slice(0, 3).map((t) => (
              <span key={t} className="qa-tag">
                #{t}
              </span>
            ))}
          </span>
        </span>
        <ChevronDown size={18} className="qa-caret" />
      </button>
      {open && (
        <div className="qa-answer">
          {item.locked ? (
            <UpgradeCard tier={item.access} title={`The model answer is part of ${item.access === 'premium' ? 'Premium' : 'Pro'}`} compact>
              Try answering it yourself first. Upgrade to compare with a model answer written for placement interviews.
            </UpgradeCard>
          ) : (
            <Markdown>{item.answer}</Markdown>
          )}
        </div>
      )}
    </div>
  )
}

function QuestionList({ topic }) {
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [page, setPage] = useState(1)
  const [openIds, setOpenIds] = useState(() => new Set())
  const query = useDebounce(search.trim())
  const { data, loading, error, reload } = useApi(`/interview${qs({ topic, difficulty, search: query, page })}`)

  const onFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const items = data?.items ?? []
  const allOpen = items.length > 0 && items.every((q) => openIds.has(q._id))
  const offset = data ? (data.page - 1) * 20 : 0

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Search questions, answers or tags..."
            value={search}
            onChange={onFilter(setSearch)}
            aria-label="Search interview questions"
          />
        </div>
        <select className="select" value={difficulty} onChange={onFilter(setDifficulty)} aria-label="Filter by difficulty">
          <option value="">Any difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
        {items.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setOpenIds(allOpen ? new Set() : new Set(items.map((q) => q._id)))}
          >
            {allOpen ? 'Hide all answers' : 'Show all answers'}
          </button>
        )}
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState icon={MessagesSquare} title="No questions found">
          {query || difficulty || topic ? 'Try another search or topic.' : 'Questions will show up here once teachers add them.'}
        </EmptyState>
      ) : (
        <>
          <p className="small muted mb-3">{plural(data.total, 'question')}</p>
          <div className="qa-list">
            {items.map((q, i) => (
              <QuestionItem
                key={q._id}
                item={q}
                number={offset + i + 1}
                open={openIds.has(q._id)}
                onToggle={() => toggle(q._id)}
                showTopic={!topic}
              />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </>
  )
}

export default function Interview() {
  const [params, setParams] = useSearchParams()
  const topic = INTERVIEW_TOPICS.some((t) => t.value === params.get('topic')) ? params.get('topic') : ''
  useTitle(topic ? `${interviewTopic(topic).label} interview questions` : 'Interview preparation')
  const { data: counts } = useApi('/interview/topics')
  const total = counts?.reduce((sum, t) => sum + t.count, 0) ?? 0
  const countOf = (value) => counts?.find((t) => t.topic === value)?.count ?? 0

  function pickTopic(value) {
    const next = new URLSearchParams(params)
    if (value) next.set('topic', value)
    else next.delete('topic')
    setParams(next)
  }

  return (
    <>
      <PageBanner
        icon={MessagesSquare}
        tone="pink"
        eyebrow="Interview Prep"
        title={topic ? interviewTopic(topic).label : 'Interview questions'}
        subtitle="Common technical and HR questions with short model answers. Try answering first, then check."
      >
        <div className="chip-row" role="group" aria-label="Topic">
          <button type="button" className={`chip ${!topic ? 'active' : ''}`} aria-pressed={!topic} onClick={() => pickTopic('')}>
            All topics <span className="count">{total}</span>
          </button>
          {INTERVIEW_TOPICS.map(({ value, short, icon: Icon }) => (
            <button
              key={value}
              type="button"
              className={`chip ${topic === value ? 'active' : ''}`}
              aria-pressed={topic === value}
              onClick={() => pickTopic(value)}
            >
              <Icon size={14} /> {short} <span className="count">{countOf(value)}</span>
            </button>
          ))}
        </div>
      </PageBanner>

      <div className="tip-card">
        <Lightbulb size={18} />
        <span>
          <b>How to practise:</b> read the question, say your answer out loud in 1–2 minutes, then open the model answer
          and compare.
        </span>
      </div>

      <QuestionList key={topic} topic={topic} />
    </>
  )
}
