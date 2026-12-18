import { useState } from 'react'
import { Link } from 'react-router'
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import Modal from '../../components/Modal'
import { SubjectIcon } from '../../components/SubjectCard'
import { Loader, ErrorMessage, EmptyState } from '../../components/ui'
import { COURSES, SEMESTERS, SUBJECT_CATEGORIES, subjectCategory } from '../../utils/constants'
import { plural } from '../../utils/format'

function SubjectForm({ subject, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: subject?.name ?? '',
    code: subject?.code ?? '',
    category: subject?.category ?? 'other',
    course: subject?.course ?? '',
    semester: subject?.semester ?? '',
    description: subject?.description ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const body = { ...form, semester: form.semester ? Number(form.semester) : null }
    try {
      if (subject) await api.patch(`/subjects/${subject._id}`, body)
      else await api.post('/subjects', body)
      onSaved(subject ? 'Subject updated' : 'Subject added')
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body form">
        <ErrorMessage error={error} />
        <div className="form-row">
          <div className="field" style={{ gridColumn: 'span 1' }}>
            <label className="label" htmlFor="s-name">Name</label>
            <input id="s-name" className="input" value={form.name} onChange={update('name')} required autoFocus />
          </div>
          <div className="field">
            <label className="label" htmlFor="s-code">
              Code <span className="optional">(optional)</span>
            </label>
            <input id="s-code" className="input" value={form.code} onChange={update('code')} placeholder="e.g. DBMS" maxLength={20} />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="s-course">
              Course <span className="optional">(optional)</span>
            </label>
            <select id="s-course" className="select" value={form.course} onChange={update('course')}>
              <option value="">All courses</option>
              {COURSES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="s-sem">
              Semester <span className="optional">(optional)</span>
            </label>
            <select id="s-sem" className="select" value={form.semester} onChange={update('semester')}>
              <option value="">Any</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="s-category">
            Category
          </label>
          <select id="s-category" className="select" value={form.category} onChange={update('category')}>
            {SUBJECT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label} ({c.hint})
              </option>
            ))}
          </select>
          <span className="hint">Decides where the subject shows up in the menu and on the home page.</span>
        </div>
        <div className="field">
          <label className="label" htmlFor="s-desc">
            Description <span className="optional">(optional)</span>
          </label>
          <textarea id="s-desc" className="textarea" rows={3} value={form.description} onChange={update('description')} maxLength={1000} />
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : subject ? 'Save changes' : 'Add subject'}
        </button>
      </div>
    </form>
  )
}

export default function AdminSubjects() {
  useTitle('Manage subjects')
  const toast = useToast()
  const { data: subjects, loading, error, reload } = useApi('/subjects')
  const [editing, setEditing] = useState(null) // null | 'new' | subject

  async function remove(subject) {
    if (!window.confirm(`Delete "${subject.name}"?`)) return
    try {
      await api.del(`/subjects/${subject._id}`)
      toast.success('Subject deleted')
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
        <span className="spacer muted small">{subjects ? plural(subjects.length, 'subject') : ''}</span>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={17} /> Add subject
        </button>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : subjects?.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects yet">
          Add the first subject to start uploading material.
        </EmptyState>
      ) : (
        subjects && (
          <div className="card table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Course / Semester</th>
                  <th className="num">Resources</th>
                  <th className="num">Quizzes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        <SubjectIcon subject={s} />
                        <div>
                          <Link to={`/subjects/${s.slug}`} className="bold" style={{ color: 'var(--text)' }}>
                            {s.name}
                          </Link>
                          {s.code && <div className="xs muted">{s.code}</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`note-tag tone-${subjectCategory(s.category).tone}`}>{subjectCategory(s.category).short}</span>
                    </td>
                    <td className="muted small">
                      {[s.course, s.semester && `Sem ${s.semester}`].filter(Boolean).join(' · ') || '-'}
                    </td>
                    <td className="num">{s.resourceCount}</td>
                    <td className="num">{s.quizCount}</td>
                    <td>
                      <div className="actions">
                        <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(s)} aria-label={`Edit ${s.name}`}>
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-icon"
                          onClick={() => remove(s)}
                          aria-label={`Delete ${s.name}`}
                          title={s.resourceCount || s.quizCount ? 'Remove its resources and quizzes first' : 'Delete'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add subject' : 'Edit subject'} onClose={() => setEditing(null)}>
          <SubjectForm subject={editing === 'new' ? null : editing} onSaved={onSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  )
}
