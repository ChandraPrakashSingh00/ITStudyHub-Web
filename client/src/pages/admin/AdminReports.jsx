import { useState } from 'react'
import { Link } from 'react-router'
import { Flag, ExternalLink, Check, X, RotateCcw, Trash2 } from 'lucide-react'
import { api, qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../../components/ui'
import { REPORT_REASONS } from '../../utils/constants'
import { plainText, timeAgo } from '../../utils/format'

const STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
  { value: '', label: 'All' },
]

const reasonLabel = (value) => REPORT_REASONS.find((r) => r.value === value)?.label ?? value

export default function AdminReports() {
  useTitle('Reports')
  const toast = useToast()
  const [status, setStatus] = useState('open')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi(`/reports${qs({ status, page })}`)

  async function setReportStatus(report, next) {
    try {
      await api.patch(`/reports/${report._id}`, { status: next })
      toast.success(next === 'open' ? 'Report reopened' : `Report ${next}`)
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Deleting the post also closes every open report about it (done by the server)
  async function deleteContent(report) {
    const what = report.targetType === 'doubt' ? 'this doubt and all its answers' : 'this answer'
    if (!window.confirm(`Delete ${what}?`)) return
    const path =
      report.targetType === 'doubt' ? `/doubts/${report.target}` : `/doubts/${report.doubt?._id}/answers/${report.target}`
    try {
      await api.del(path)
      toast.success('Content deleted and report resolved')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <div className="toolbar">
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
        <p className="muted small spacer">Posts that students flagged as spam, abusive or wrong.</p>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Flag} title={status === 'open' ? 'No open reports' : 'No reports here'}>
            {status === 'open' ? 'Nothing needs your attention right now.' : null}
          </EmptyState>
        </div>
      ) : (
        data && (
          <>
            <div className="card">
              {data.items.map((r) => (
                <div key={r._id} className="answer stack" style={{ gap: 10 }}>
                  <div className="row">
                    <span className="badge badge-danger">
                      <Flag size={12} /> {reasonLabel(r.reason)}
                    </span>
                    <span className="badge">{r.targetType}</span>
                    {r.status !== 'open' && (
                      <span className={`badge ${r.status === 'resolved' ? 'badge-success' : ''}`}>{r.status}</span>
                    )}
                    <span className="xs muted spacer">
                      by {r.reporter?.name ?? 'deleted user'} · {timeAgo(r.createdAt)}
                      {r.resolvedBy && ` · handled by ${r.resolvedBy.name}`}
                    </span>
                  </div>

                  {r.details && <p className="small">&ldquo;{r.details}&rdquo;</p>}

                  <div className="quote-box">
                    {r.content ? (
                      <>
                        <div className="xs muted mb-3" style={{ marginBottom: 4 }}>
                          {r.content.isAI ? 'AI Helper' : (r.content.author?.name ?? 'Deleted user')} wrote
                          {r.doubt?.title && r.targetType === 'answer' && ` on "${r.doubt.title}"`}:
                        </div>
                        {r.content.title && <div className="bold">{r.content.title}</div>}
                        <div className="clamp-2">{plainText(r.content.body)}</div>
                      </>
                    ) : (
                      <em>This content has been deleted.</em>
                    )}
                  </div>

                  <div className="row" style={{ gap: 6 }}>
                    {r.doubt && r.content && (
                      <Link to={`/doubts/${r.doubt._id}`} className="btn btn-sm btn-secondary">
                        <ExternalLink size={14} /> View
                      </Link>
                    )}
                    {r.content && (
                      <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => deleteContent(r)}>
                        <Trash2 size={14} /> Delete {r.targetType}
                      </button>
                    )}
                    <span className="spacer" />
                    {r.status === 'open' ? (
                      <>
                        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setReportStatus(r, 'dismissed')}>
                          <X size={14} /> Dismiss
                        </button>
                        <button type="button" className="btn btn-sm btn-success-soft" onClick={() => setReportStatus(r, 'resolved')}>
                          <Check size={14} /> Mark resolved
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => setReportStatus(r, 'open')}>
                        <RotateCcw size={14} /> Reopen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}
    </>
  )
}
