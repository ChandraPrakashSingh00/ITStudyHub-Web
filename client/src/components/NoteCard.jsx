import { useState } from 'react'
import { Link } from 'react-router'
import { BookOpenText, Download, Eye, Star } from 'lucide-react'
import { api, fileUrl } from '../api/client'
import { resourceType, subjectCategory } from '../utils/constants'
import { compactNumber, formatNumber, ratingText, subjectAbbr } from '../utils/format'
import { previewKind } from '../utils/files'
import PreviewModal from './PreviewModal'
import TechArt from './TechArt'
import { techStyle } from '../utils/techStyle'
import { PlanBadge } from './PlanBadge'

// Card for the "Popular notes" row: opens the preview, or the file / link in a new tab
export default function NoteCard({ resource }) {
  const type = resourceType(resource.type)
  const subject = resource.subject
  const category = subjectCategory(subject?.category)
  const { tag, art } = techStyle({ subject, title: resource.title, category })
  const rated = resource.ratingCount > 0
  const [views, setViews] = useState(resource.views ?? 0)
  const [preview, setPreview] = useState(false)
  const href = resource.fileUrl ? fileUrl(resource.fileUrl) : resource.url
  const canPreview = Boolean(previewKind(resource))

  function countView() {
    setViews((v) => v + 1)
    api.post(`/resources/${resource._id}/view`).catch(() => {})
  }

  const body = (
    <>
      <span className="note-main">
        <span className="note-tag" style={{ background: tag }}>
          {subject ? subject.code || subjectAbbr(subject) : type.label}
        </span>
        <h3 className="note-title clamp-2">{resource.title}</h3>
        {resource.locked && <PlanBadge tier={resource.access} locked />}
        <span className="note-foot">
          <span title={`Opened ${formatNumber(views)} times`}>
            {resource.hasContent ? <BookOpenText size={16} /> : resource.file ? <Download size={16} /> : <Eye size={16} />}{' '}
            {compactNumber(views)}
          </span>
          <span className="note-rating" title={ratingText(resource.ratingAvg ?? 0, resource.ratingCount ?? 0)}>
            <Star size={16} className={rated ? 'filled' : ''} />
            {rated ? resource.ratingAvg.toFixed(1) : 'New'}
          </span>
        </span>
      </span>
      <span className="note-art" aria-hidden="true">
        <TechArt art={art} category={category} />
      </span>
    </>
  )

  // Written notes open in the on-site reader, which counts the view itself; locked files go to the plans
  if (resource.hasContent || resource.locked) {
    return (
      <Link className="note-card" to={resource.hasContent ? `/read/${resource._id}` : '/pricing'}>
        {body}
      </Link>
    )
  }

  return (
    <>
      {canPreview ? (
        <button
          type="button"
          className="note-card"
          onClick={() => {
            countView()
            setPreview(true)
          }}
        >
          {body}
        </button>
      ) : (
        <a className="note-card" href={href} target="_blank" rel="noreferrer" onClick={countView}>
          {body}
        </a>
      )}
      {preview && <PreviewModal resource={resource} onClose={() => setPreview(false)} />}
    </>
  )
}
