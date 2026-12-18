import { Pin } from 'lucide-react'
import Markdown from './Markdown'
import { formatDate } from '../utils/format'

export default function NoticeItem({ notice }) {
  return (
    <article id={notice._id} className={`notice ${notice.pinned ? 'pinned' : ''}`}>
      <div className="row" style={{ gap: 8 }}>
        {notice.pinned && (
          <span className="badge badge-warning">
            <Pin size={12} /> Pinned
          </span>
        )}
        <h3>{notice.title}</h3>
      </div>
      <div className="xs muted mt-1">
        {notice.author?.name ?? 'Staff'} · {formatDate(notice.createdAt)}
      </div>
      <Markdown className="mt-2 small">{notice.body}</Markdown>
    </article>
  )
}
