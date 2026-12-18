import { useState } from 'react'
import { Link } from 'react-router'
import {
  Download,
  ExternalLink,
  Circle,
  CircleCheck,
  Paperclip,
  Link2,
  Bookmark,
  Eye,
  Sparkles,
  ScanEye,
  BookOpenText,
  Clock,
  Lock,
} from 'lucide-react'
import { api, fileUrl } from '../api/client'
import { useBookmarks } from '../hooks/useBookmarks'
import { useConfig } from '../hooks/useConfig'
import { resourceType } from '../utils/constants'
import { formatDate, formatSize, hostname, plural } from '../utils/format'
import PreviewModal from './PreviewModal'
import { previewKind } from '../utils/files'
import SummaryModal from './SummaryModal'
import StarRating from './StarRating'
import { PlanBadge } from './PlanBadge'

// One row in a resource list. Pass onToggle to show the "Mark done" button.
export default function ResourceItem({ resource, completed, onToggle, showSubject, note }) {
  const type = resourceType(resource.type)
  const Icon = type.icon
  const href = resource.fileUrl ? fileUrl(resource.fileUrl) : resource.url
  const bookmarks = useBookmarks()
  const { aiEnabled } = useConfig()
  const [views, setViews] = useState(resource.views ?? 0)
  const [hasSummary, setHasSummary] = useState(Boolean(resource.hasSummary))
  const [dialog, setDialog] = useState(null) // 'preview' | 'summary'

  const saved = bookmarks.saved.has(resource._id)
  // Written notes are read on the site at /read/:id
  const readable = Boolean(resource.hasContent)
  const readPath = `/read/${resource._id}`
  // Above the student's plan: no file or link; written notes still open a short preview
  const locked = Boolean(resource.locked)
  const canPreview = !readable && !locked && Boolean(previewKind(resource))
  const showSummary = !locked && (hasSummary || (aiEnabled && resource.canSummarize))

  function countView() {
    setViews((v) => v + 1)
    api.post(`/resources/${resource._id}/view`).catch(() => {})
  }

  return (
    <div className="resource">
      <div className={`resource-icon ${type.tint}`}>
        <Icon size={20} />
      </div>

      <div className="resource-main">
        <div className="resource-title">
          {readable ? <Link to={readPath}>{resource.title}</Link> : locked ? <Link to="/pricing">{resource.title}</Link> : resource.title}
        </div>
        {resource.description && <p className="resource-desc clamp-2">{resource.description}</p>}
        <div className="meta">
          <span className={`badge ${type.badge}`}>{type.label}</span>
          <PlanBadge tier={resource.access} locked={locked} />
          {note && <span className="badge badge-primary">{note}</span>}
          {showSubject && resource.subject && (
            <Link to={`/subjects/${resource.subject.slug}`}>{resource.subject.name}</Link>
          )}
          {resource.year && <span>Year {resource.year}</span>}
          {readable ? (
            <span>
              <Clock size={13} /> {resource.readingMinutes ?? 1} min read
            </span>
          ) : resource.file ? (
            <span title={resource.file.originalName}>
              <Paperclip size={13} /> {formatSize(resource.file.size)}
            </span>
          ) : (
            resource.url && (
              <span>
                <Link2 size={13} /> {hostname(resource.url)}
              </span>
            )
          )}
          {views > 0 && (
            <span title="Times opened">
              <Eye size={13} /> {plural(views, 'view')}
            </span>
          )}
          <span>{formatDate(resource.createdAt)}</span>
          <StarRating resource={resource} />
        </div>
      </div>

      <div className="resource-actions">
        {onToggle && (
          <button
            type="button"
            className={`btn btn-sm btn-secondary check-btn ${completed ? 'done' : ''}`}
            onClick={() => onToggle(resource._id)}
            aria-pressed={completed}
          >
            {completed ? <CircleCheck size={16} /> : <Circle size={16} />}
            {completed ? 'Completed' : 'Mark done'}
          </button>
        )}
        {bookmarks.enabled && (
          <button
            type="button"
            className={`btn btn-sm btn-ghost btn-icon icon-toggle ${saved ? 'active' : ''}`}
            onClick={() => bookmarks.toggle(resource._id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from saved' : 'Save for later'}
            title={saved ? 'Remove from saved' : 'Save for later'}
          >
            <Bookmark size={17} />
          </button>
        )}
        {showSummary && (
          <button
            type="button"
            className="btn btn-sm btn-ghost btn-icon"
            onClick={() => setDialog('summary')}
            aria-label="AI summary"
            title="AI summary"
            style={{ color: 'var(--violet)' }}
          >
            <Sparkles size={17} />
          </button>
        )}
        {canPreview && (
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => {
              countView()
              setDialog('preview')
            }}
          >
            <ScanEye size={15} /> Preview
          </button>
        )}
        {locked ? (
          <Link className="btn btn-sm btn-primary" to="/pricing" title={`Needs the ${resource.access === 'premium' ? 'Premium' : 'Pro'} plan`}>
            <Lock size={15} /> Unlock
          </Link>
        ) : readable ? (
          <Link className="btn btn-sm btn-primary" to={readPath}>
            <BookOpenText size={15} /> Read
          </Link>
        ) : (
          <a className="btn btn-sm btn-primary" href={href} target="_blank" rel="noreferrer" onClick={countView}>
            {resource.file ? <Download size={15} /> : <ExternalLink size={15} />}
            Open
          </a>
        )}
      </div>

      {dialog === 'preview' && <PreviewModal resource={resource} onClose={() => setDialog(null)} />}
      {dialog === 'summary' && (
        <SummaryModal resource={resource} onClose={() => setDialog(null)} onCreated={() => setHasSummary(true)} />
      )}
    </div>
  )
}
