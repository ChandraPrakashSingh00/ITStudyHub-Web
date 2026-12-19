import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Upload, FileText, Paperclip, Link2, PenLine } from 'lucide-react'
import { Link } from 'react-router'
import { api, fileUrl, qs } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useConfig } from '../../hooks/useConfig'
import { useToast } from '../../hooks/useToast'
import { useDebounce } from '../../hooks/useDebounce'
import { useTitle } from '../../hooks/useTitle'
import Modal from '../../components/Modal'
import MarkdownEditor from '../../components/MarkdownEditor'
import { PlanBadge } from '../../components/PlanBadge'
import { ACCESS_OPTIONS } from '../../utils/plans'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../../components/ui'
import { RESOURCE_TYPES, resourceType } from '../../utils/constants'
import { formatDate, formatSize, hostname } from '../../utils/format'

const ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg'

function ResourceForm({ resource, subjects, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: resource?.title ?? '',
    type: resource?.type ?? 'notes',
    subject: resource?.subject?._id ?? '',
    year: resource?.year ?? '',
    description: resource?.description ?? '',
    url: resource?.url ?? '',
    content: resource?.content ?? '',
    access: resource?.access ?? 'free',
  })
  // file | link | write (Markdown notes read on the site)
  const [source, setSource] = useState(resource?.hasContent ? 'write' : resource && !resource.file ? 'link' : 'file')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const { maxFileSizeMb } = useConfig()
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (source === 'file' && !file && !resource?.file) {
      setError(new Error('Choose a file to upload'))
      return
    }
    if (source === 'file' && file?.size > maxFileSizeMb * 1024 * 1024) {
      setError(new Error(`This file is too large (max ${maxFileSizeMb} MB). Compress it, or put it on Google Drive and add it as a link.`))
      return
    }
    if (source === 'write' && !form.content.trim()) {
      setError(new Error('Write the notes first'))
      return
    }

    const data = new FormData()
    data.append('title', form.title)
    data.append('type', form.type)
    data.append('subject', form.subject)
    data.append('description', form.description)
    data.append('access', form.access)
    data.append('year', form.type === 'paper' ? form.year : '')
    if (source === 'file') {
      if (file) data.append('file', file)
      data.append('url', '')
    } else if (source === 'link') {
      data.append('url', form.url)
      if (resource?.file) data.append('removeFile', 'true')
    } else {
      data.append('content', form.content)
      data.append('url', '')
      if (resource?.file) data.append('removeFile', 'true')
    }
    // Switching away from written notes clears them
    if (source !== 'write' && resource?.hasContent) data.append('content', '')

    setBusy(true)
    setError(null)
    try {
      if (resource) await api.patch(`/resources/${resource._id}`, data)
      else await api.post('/resources', data)
      onSaved(resource ? 'Resource updated' : 'Resource added')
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
          <label className="label" htmlFor="r-title">Title</label>
          <input id="r-title" className="input" value={form.title} onChange={update('title')} placeholder="e.g. Unit 1: Introduction" required autoFocus />
        </div>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="r-subject">Subject</label>
            <select id="r-subject" className="select" value={form.subject} onChange={update('subject')} required>
              <option value="">Select subject</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="r-type">Type</label>
            <select id="r-type" className="select" value={form.type} onChange={update('type')}>
              {RESOURCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="r-access">Access</label>
            <select id="r-access" className="select" value={form.access} onChange={update('access')}>
              {ACCESS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {form.type === 'paper' && (
            <div className="field">
              <label className="label" htmlFor="r-year">Exam year</label>
              <input id="r-year" type="number" className="input" min={1990} max={2100} value={form.year} onChange={update('year')} placeholder="e.g. 2024" />
            </div>
          )}
        </div>
        <div className="field">
          <label className="label" htmlFor="r-desc">
            Description <span className="optional">(optional)</span>
          </label>
          <textarea id="r-desc" className="textarea" rows={3} value={form.description} onChange={update('description')} maxLength={2000} />
        </div>

        <div className="field">
          <span className="label">Source</span>
          <div className="segmented" role="group" aria-label="Source">
            <button type="button" className={source === 'file' ? 'active' : ''} onClick={() => setSource('file')}>
              <Upload size={15} /> Upload file
            </button>
            <button type="button" className={source === 'link' ? 'active' : ''} onClick={() => setSource('link')}>
              <Link2 size={15} /> Link
            </button>
            <button type="button" className={source === 'write' ? 'active' : ''} onClick={() => setSource('write')}>
              <PenLine size={15} /> Write notes
            </button>
          </div>
        </div>

        {source === 'write' ? (
          <>
            <MarkdownEditor
              id="r-content"
              label="Notes"
              value={form.content}
              onChange={(content) => setForm((f) => ({ ...f, content }))}
              rows={14}
              maxLength={100000}
              placeholder={'## Introduction\n\nWrite the notes in Markdown. Use ## for sections, - for lists and ``` for code.'}
            />
            <p className="hint">Students read these notes on the site and can print them or save them as a PDF.</p>
          </>
        ) : source === 'file' ? (
          <label className="file-drop">
            <Upload size={22} />
            {file ? (
              <strong>
                {file.name} ({formatSize(file.size)})
              </strong>
            ) : resource?.file ? (
              <span>
                Current file: <strong>{resource.file.originalName}</strong>. Choose a new file to replace it.
              </span>
            ) : (
              <span>
                <strong>Click to choose a file</strong>
              </span>
            )}
            <span className="hint">PDF, Word, PowerPoint, text or image · max {maxFileSizeMb} MB</span>
            <input type="file" accept={ACCEPT} hidden onChange={(e) => setFile(e.target.files[0] ?? null)} />
          </label>
        ) : (
          <div className="field">
            <label className="label" htmlFor="r-url">URL</label>
            <input id="r-url" type="url" className="input" value={form.url} onChange={update('url')} placeholder="https://..." required />
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : resource ? 'Save changes' : source === 'file' ? 'Upload' : 'Add resource'}
        </button>
      </div>
    </form>
  )
}

// Lists don't include the text of written notes, so load the full resource before editing it
function EditResource({ resource, ...props }) {
  const full = useApi(resource.hasContent ? `/resources/${resource._id}` : null)
  if (!resource.hasContent) return <ResourceForm resource={resource} {...props} />
  if (full.error) {
    return (
      <div className="modal-body">
        <ErrorMessage error={full.error} onRetry={full.reload} />
      </div>
    )
  }
  if (!full.data) return <Loader />
  return <ResourceForm resource={full.data} {...props} />
}

export default function AdminResources() {
  useTitle('Manage resources')
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | resource
  const query = useDebounce(search.trim())

  const subjects = useApi('/subjects')
  const { data, loading, error, reload } = useApi(`/resources${qs({ search: query, subject, type, page, limit: 15 })}`)

  const onFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  async function remove(resource) {
    if (!window.confirm(`Delete "${resource.title}"? Students' progress for it will also be removed.`)) return
    try {
      await api.del(`/resources/${resource._id}`)
      toast.success('Resource deleted')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  function onSaved(message) {
    toast.success(message)
    setEditing(null)
    reload()
  }

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input className="input" type="search" placeholder="Search..." value={search} onChange={onFilter(setSearch)} aria-label="Search resources" />
        </div>
        <select className="select" value={subject} onChange={onFilter(setSubject)} aria-label="Filter by subject">
          <option value="">All subjects</option>
          {subjects.data?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <select className="select" value={type} onChange={onFilter(setType)} aria-label="Filter by type">
          <option value="">All types</option>
          {RESOURCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.plural}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')} disabled={!subjects.data?.length}>
          <Plus size={17} /> Add resource
        </button>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState icon={FileText} title="No resources found">
          Upload or write notes, add previous papers or tutorial links for students.
        </EmptyState>
      ) : (
        data && (
          <>
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Source</th>
                    <th>Added</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((r) => {
                    const t = resourceType(r.type)
                    return (
                      <tr key={r._id}>
                        <td>
                          <div className="bold">
                            {r.title} <PlanBadge tier={r.access} />
                          </div>
                          {r.year && <div className="xs muted">Year {r.year}</div>}
                        </td>
                        <td className="small">{r.subject?.name}</td>
                        <td>
                          <span className={`badge ${t.badge}`}>{t.label}</span>
                        </td>
                        <td className="small">
                          {r.hasContent ? (
                            <Link to={`/read/${r._id}`}>
                              <PenLine size={13} style={{ verticalAlign: 'middle' }} /> Written notes · {r.readingMinutes ?? 1} min read
                            </Link>
                          ) : r.file ? (
                            <a href={fileUrl(r.fileUrl)} target="_blank" rel="noreferrer" title={r.file.originalName}>
                              <Paperclip size={13} style={{ verticalAlign: 'middle' }} /> {formatSize(r.file.size)}
                            </a>
                          ) : (
                            <a href={r.url} target="_blank" rel="noreferrer">
                              <Link2 size={13} style={{ verticalAlign: 'middle' }} /> {hostname(r.url)}
                            </a>
                          )}
                        </td>
                        <td className="small muted">{formatDate(r.createdAt)}</td>
                        <td>
                          <div className="actions">
                            <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(r)} aria-label={`Edit ${r.title}`}>
                              <Pencil size={16} />
                            </button>
                            <button type="button" className="btn btn-danger-ghost btn-icon" onClick={() => remove(r)} aria-label={`Delete ${r.title}`}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add resource' : 'Edit resource'} onClose={() => setEditing(null)} wide>
          {editing === 'new' ? (
            <ResourceForm subjects={subjects.data ?? []} onSaved={onSaved} onCancel={() => setEditing(null)} />
          ) : (
            <EditResource
              key={editing._id}
              resource={editing}
              subjects={subjects.data ?? []}
              onSaved={onSaved}
              onCancel={() => setEditing(null)}
            />
          )}
        </Modal>
      )}
    </>
  )
}
