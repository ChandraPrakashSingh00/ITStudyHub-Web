import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  Printer,
  Clock,
  Eye,
  Bookmark,
  Circle,
  CircleCheck,
  Sparkles,
  ExternalLink,
  Download,
  ListOrdered,
  FileText,
} from 'lucide-react'
import { api, fileUrl, qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import { useBookmarks } from '../hooks/useBookmarks'
import { useCompleted } from '../hooks/useCompleted'
import { useConfig } from '../hooks/useConfig'
import Markdown from '../components/Markdown'
import StarRating from '../components/StarRating'
import SummaryModal from '../components/SummaryModal'
import { SubjectIcon } from '../components/SubjectCard'
import { Loader, ErrorMessage } from '../components/ui'
import { resourceType } from '../utils/constants'
import { formatDate, plural } from '../utils/format'
import NotFound from './NotFound'
import { PlanBadge, UpgradeCard } from '../components/PlanBadge'

// "## Heading" lines of the notes, for the contents list
function headings(markdown = '') {
  let inCode = false
  const out = []
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) inCode = !inCode
    else if (!inCode && line.startsWith('## ')) out.push(line.slice(3).replace(/[*_`]/g, '').trim())
  }
  return out
}

function scrollToHeading(text) {
  const el = [...document.querySelectorAll('.read-body h2')].find((h) => h.textContent.trim() === text)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function ResourceRead() {
  const { id } = useParams()
  const { data: r, loading, error, reload } = useApi(`/resources/${id}`)
  useTitle(r?.title ?? 'Notes')
  const bookmarks = useBookmarks()
  const { enabled: canTrack, completed, toggle } = useCompleted()
  const { aiEnabled } = useConfig()
  const [summaryOpen, setSummaryOpen] = useState(false)
  const counted = useRef(null)
  const others = useApi(r?.subject ? `/resources${qs({ subject: r.subject._id, type: r.type, sort: 'title', limit: 20 })}` : null)

  // One view per page open (the ref stops the double run in development)
  useEffect(() => {
    if (!r?._id || counted.current === r._id) return
    counted.current = r._id
    api.post(`/resources/${r._id}/view`).catch(() => {})
  }, [r?._id])

  if (loading) return <Loader />
  if (error?.status === 404 || error?.status === 400) return <NotFound />
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!r) return null

  const type = resourceType(r.type)
  const toc = r.locked ? [] : headings(r.content)
  const saved = bookmarks.saved.has(r._id)
  const done = completed.has(r._id)
  const href = r.fileUrl ? fileUrl(r.fileUrl) : r.url
  const showSummary = !r.locked && (r.hasSummary || (aiEnabled && r.canSummarize))

  return (
    <div className="read-layout">
      <article className="read-main">
        <Link to={r.subject ? `/subjects/${r.subject.slug}` : '/notes'} className="back-link">
          <ArrowLeft size={16} /> {r.subject ? r.subject.name : 'All notes'}
        </Link>
        <header className="article-head">
          <div className="row" style={{ gap: 8 }}>
            <span className={`badge ${type.badge}`}>{type.label}</span>
            {r.year && <span className="badge">Year {r.year}</span>}
            <PlanBadge tier={r.access} locked={r.locked} />
          </div>
          <h1 className="article-title">{r.title}</h1>
          {r.description && <p className="read-desc">{r.description}</p>}
          <div className="article-meta">
            {r.readingMinutes && (
              <span>
                <Clock size={14} /> {r.readingMinutes} min read
              </span>
            )}
            <span>
              <Eye size={14} /> {plural((r.views ?? 0) + 1, 'view')}
            </span>
            <span>Updated {formatDate(r.updatedAt)}</span>
            <StarRating key={r._id} resource={r} />
          </div>
        </header>

        {r.locked ? (
          <>
            {r.preview && (
              <div className="card article-body read-body read-preview" aria-label="Preview">
                <Markdown>{r.preview}</Markdown>
              </div>
            )}
            <UpgradeCard tier={r.access} title={`Read the full ${type.label.toLowerCase()} with ${r.access === 'premium' ? 'Premium' : 'Pro'}`} />
          </>
        ) : r.hasContent ? (
          <div className="card article-body read-body">
            <Markdown>{r.content}</Markdown>
          </div>
        ) : (
          <div className="card card-body">
            <p className="mb-3">This resource is a {r.file ? 'file' : 'link'}. Open it to read.</p>
            <a className="btn btn-primary" href={href} target="_blank" rel="noreferrer">
              {r.file ? <Download size={16} /> : <ExternalLink size={16} />} Open
            </a>
          </div>
        )}
      </article>

      <aside className="read-side">
        <div className="card read-actions">
          {r.subject && (
            <Link to={`/subjects/${r.subject.slug}`} className="read-subject">
              <SubjectIcon subject={r.subject} />
              <span>
                <span className="xs muted">Subject</span>
                <span className="bold small">{r.subject.name}</span>
              </span>
            </Link>
          )}
          {canTrack && (
            <button type="button" className={`btn btn-secondary check-btn ${done ? 'done' : ''}`} onClick={() => toggle(r._id)} aria-pressed={done}>
              {done ? <CircleCheck size={16} /> : <Circle size={16} />} {done ? 'Completed' : 'Mark as done'}
            </button>
          )}
          {bookmarks.enabled && (
            <button type="button" className={`btn btn-secondary ${saved ? 'saved' : ''}`} onClick={() => bookmarks.toggle(r._id)} aria-pressed={saved}>
              <Bookmark size={16} /> {saved ? 'Saved' : 'Save for later'}
            </button>
          )}
          {showSummary && (
            <button type="button" className="btn btn-secondary" onClick={() => setSummaryOpen(true)}>
              <Sparkles size={16} color="var(--violet)" /> AI summary
            </button>
          )}
          {r.hasContent && !r.locked && (
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={16} /> Print / Save as PDF
            </button>
          )}
        </div>

        {toc.length > 1 && (
          <nav className="card read-toc" aria-label="Contents">
            <div className="read-side-title">
              <ListOrdered size={15} /> Contents
            </div>
            {toc.map((h) => (
              <button key={h} type="button" onClick={() => scrollToHeading(h)}>
                {h}
              </button>
            ))}
          </nav>
        )}

        {others.data?.items.length > 1 && (
          <nav className="card read-toc" aria-label={`More ${type.plural.toLowerCase()}`}>
            <div className="read-side-title">
              <FileText size={15} /> More {type.plural.toLowerCase()} in this subject
            </div>
            {others.data.items.map((o) =>
              o._id === r._id ? (
                <span key={o._id} className="current" aria-current="page">
                  {o.title}
                </span>
              ) : (
                <Link key={o._id} to={o.hasContent ? `/read/${o._id}` : `/subjects/${r.subject.slug}`}>
                  {o.title}
                </Link>
              ),
            )}
          </nav>
        )}
      </aside>

      {summaryOpen && <SummaryModal resource={r} onClose={() => setSummaryOpen(false)} />}
    </div>
  )
}
