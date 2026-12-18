import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Plus, Trash2, X, FileSpreadsheet, FileDown, WandSparkles } from 'lucide-react'
import { api } from '../../api/client'
import { useApi } from '../../hooks/useApi'
import { useConfig } from '../../hooks/useConfig'
import { useToast } from '../../hooks/useToast'
import { useTitle } from '../../hooks/useTitle'
import Modal from '../../components/Modal'
import { Loader, ErrorMessage } from '../../components/ui'
import { DIFFICULTIES, NEGATIVE_MARKING } from '../../utils/constants'
import { readQuizFile, rowsToQuestions, TEMPLATE_CSV } from '../../utils/quizImport'
import { plural } from '../../utils/format'
import { ACCESS_OPTIONS } from '../../utils/plans'

const LETTERS = 'ABCDEF'
const newQuestion = () => ({ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' })
const isBlank = (q) => !q.question.trim() && q.options.every((o) => !o.trim())

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'quiz-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

// Asks the AI for draft questions. Nothing is saved until the teacher saves the quiz.
function GenerateModal({ subject, subjectName, onClose, onGenerated }) {
  const [form, setForm] = useState({ topic: '', count: 5, difficulty: 'medium' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const draft = await api.post('/quizzes/generate', {
        topic: form.topic,
        count: Number(form.count),
        difficulty: form.difficulty,
        subject: subject || undefined,
      })
      onGenerated(draft)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <Modal title="Generate questions with AI" onClose={busy ? () => {} : onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body form">
          <ErrorMessage error={error} />
          <div className="field">
            <label className="label" htmlFor="ai-topic">Topic</label>
            <input
              id="ai-topic"
              className="input"
              value={form.topic}
              onChange={update('topic')}
              placeholder="e.g. Normalization: 1NF, 2NF, 3NF and BCNF"
              maxLength={300}
              required
              autoFocus
            />
            {subjectName && <span className="hint">Subject: {subjectName}</span>}
          </div>
          <div className="form-row">
            <div className="field">
              <label className="label" htmlFor="ai-count">Number of questions</label>
              <input id="ai-count" type="number" className="input" min={1} max={15} value={form.count} onChange={update('count')} />
            </div>
            <div className="field">
              <label className="label" htmlFor="ai-diff">Difficulty</label>
              <select id="ai-diff" className="select" value={form.difficulty} onChange={update('difficulty')}>
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="hint">The questions are added to the editor so you can check and fix them before saving.</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <WandSparkles size={16} /> {busy ? 'Writing questions...' : 'Generate'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function QuizForm({ quiz, subjects }) {
  const toast = useToast()
  const navigate = useNavigate()
  const { aiEnabled } = useConfig()
  const fileInput = useRef(null)
  const [generating, setGenerating] = useState(false)
  const [importErrors, setImportErrors] = useState([])
  const [settings, setSettings] = useState({
    shuffleQuestions: quiz?.shuffleQuestions ?? false,
    shuffleOptions: quiz?.shuffleOptions ?? false,
    allowPractice: quiz?.allowPractice ?? true,
    negativeMarking: quiz?.negativeMarking ?? 0,
    access: quiz?.access ?? 'free',
  })
  const [form, setForm] = useState({
    title: quiz?.title ?? '',
    subject: quiz?.subject?._id ?? '',
    difficulty: quiz?.difficulty ?? 'medium',
    durationMinutes: quiz?.durationMinutes ?? '',
    description: quiz?.description ?? '',
  })
  const [questions, setQuestions] = useState(
    quiz?.questions.map(({ question, options, correctAnswer, explanation }) => ({
      question,
      options: [...options],
      correctAnswer,
      explanation: explanation ?? '',
    })) ?? [newQuestion()]
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const changeQuestion = (qi, changes) =>
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, ...changes } : q)))

  const changeOption = (qi, oi, value) =>
    setQuestions((qs) =>
      qs.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q))
    )

  const addOption = (qi) =>
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, options: [...q.options, ''] } : q)))

  const removeOption = (qi, oi) =>
    setQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qi) return q
        let correct = q.correctAnswer
        if (oi === correct) correct = 0
        else if (oi < correct) correct -= 1
        return { ...q, options: q.options.filter((_, j) => j !== oi), correctAnswer: correct }
      })
    )

  const removeQuestion = (qi) => setQuestions((qs) => qs.filter((_, i) => i !== qi))

  // Imported / generated questions replace a single empty question, otherwise they are added at the end
  const addQuestions = (list) => setQuestions((qs) => [...qs.filter((q) => !isBlank(q)), ...list])

  async function handleImport(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const { questions: imported, errors } = rowsToQuestions(await readQuizFile(file))
      setImportErrors(errors)
      if (imported.length) {
        addQuestions(imported)
        toast.success(`Imported ${plural(imported.length, 'question')}`)
      } else {
        toast.error('No questions could be imported')
      }
    } catch (err) {
      setImportErrors([err.message || 'Could not read the file'])
    }
  }

  function handleGenerated(draft) {
    setGenerating(false)
    addQuestions(draft.questions.map((q) => ({ ...q, explanation: q.explanation ?? '' })))
    setForm((f) => ({
      ...f,
      title: f.title || draft.title,
      description: f.description || draft.description,
      difficulty: draft.difficulty || f.difficulty,
    }))
    toast.success(`AI added ${plural(draft.questions.length, 'question')}. Please review them.`)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (questions.length === 0) {
      setError(new Error('Add at least one question'))
      return
    }
    const payload = {
      ...form,
      ...settings,
      negativeMarking: Number(settings.negativeMarking),
      durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
      questions: questions.map((q) => ({
        question: q.question,
        options: q.options.map((o) => o.trim()),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      })),
    }
    setBusy(true)
    setError(null)
    try {
      if (quiz) await api.patch(`/quizzes/${quiz._id}`, payload)
      else await api.post('/quizzes', payload)
      toast.success(quiz ? 'Quiz updated' : 'Quiz created')
      navigate('/admin/quizzes')
    } catch (err) {
      setError(err)
      setBusy(false)
      window.scrollTo(0, 0)
    }
  }

  return (
    <>
    <form className="stack-lg" onSubmit={handleSubmit} style={{ maxWidth: 860 }}>
      <ErrorMessage error={error} />

      <div className="card">
        <div className="card-header">
          <h2>Quiz details</h2>
        </div>
        <div className="card-body form">
          <div className="field">
            <label className="label" htmlFor="q-title">Title</label>
            <input id="q-title" className="input" value={form.title} onChange={update('title')} required autoFocus />
          </div>
          <div className="form-row">
            <div className="field">
              <label className="label" htmlFor="q-subject">Subject</label>
              <select id="q-subject" className="select" value={form.subject} onChange={update('subject')} required>
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="field">
                <label className="label" htmlFor="q-diff">Difficulty</label>
                <select id="q-diff" className="select" value={form.difficulty} onChange={update('difficulty')}>
                  {DIFFICULTIES.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="q-time">
                  Minutes <span className="optional">(optional)</span>
                </label>
                <input
                  id="q-time"
                  type="number"
                  className="input"
                  min={1}
                  max={180}
                  value={form.durationMinutes}
                  onChange={update('durationMinutes')}
                  placeholder="No limit"
                />
              </div>
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="q-desc">
              Description <span className="optional">(optional)</span>
            </label>
            <textarea id="q-desc" className="textarea" rows={2} value={form.description} onChange={update('description')} maxLength={1000} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Settings</h2>
        </div>
        <div className="card-body form">
          <div className="form-row">
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.shuffleQuestions}
                onChange={(e) => setSettings((s) => ({ ...s, shuffleQuestions: e.target.checked }))}
              />
              <span>
                <span className="bold small">Shuffle questions</span>
                <span className="hint" style={{ display: 'block' }}>Every attempt gets a different order</span>
              </span>
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.shuffleOptions}
                onChange={(e) => setSettings((s) => ({ ...s, shuffleOptions: e.target.checked }))}
              />
              <span>
                <span className="bold small">Shuffle options</span>
                <span className="hint" style={{ display: 'block' }}>A, B, C, D are mixed for each student</span>
              </span>
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.allowPractice}
                onChange={(e) => setSettings((s) => ({ ...s, allowPractice: e.target.checked }))}
              />
              <span>
                <span className="bold small">Allow practice mode</span>
                <span className="hint" style={{ display: 'block' }}>Students can check answers one by one (not saved)</span>
              </span>
            </label>
            <div className="field">
              <label className="label" htmlFor="q-neg">Negative marking</label>
              <select
                id="q-neg"
                className="select"
                value={settings.negativeMarking}
                onChange={(e) => setSettings((s) => ({ ...s, negativeMarking: Number(e.target.value) }))}
              >
                {NEGATIVE_MARKING.map((n) => (
                  <option key={n.value} value={n.value}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="q-access">Access</label>
              <select id="q-access" className="select" value={settings.access} onChange={(e) => setSettings((s) => ({ ...s, access: e.target.value }))}>
                {ACCESS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <h2 className="section-title spacer">Questions ({questions.length})</h2>
        <input ref={fileInput} type="file" accept=".csv,.xlsx" hidden onChange={handleImport} />
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => fileInput.current?.click()}>
          <FileSpreadsheet size={15} /> Import CSV / Excel
        </button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={downloadTemplate}>
          <FileDown size={15} /> Template
        </button>
        {aiEnabled && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setGenerating(true)} style={{ color: 'var(--violet)' }}>
            <WandSparkles size={15} /> Generate with AI
          </button>
        )}
      </div>

      {importErrors.length > 0 && (
        <div className="alert alert-error">
          <div className="spacer">
            <strong>Some rows were skipped:</strong>
            <ul className="rules mt-1">
              {importErrors.slice(0, 8).map((err) => (
                <li key={err}>{err}</li>
              ))}
              {importErrors.length > 8 && <li>...and {importErrors.length - 8} more</li>}
            </ul>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setImportErrors([])} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {questions.map((q, qi) => (
        <div key={qi} className="question-card">
          <div className="question-card-head">
            <span className="bold">Question {qi + 1}</span>
            <button
              type="button"
              className="btn btn-sm btn-danger-ghost"
              onClick={() => removeQuestion(qi)}
              disabled={questions.length === 1}
            >
              <Trash2 size={14} /> Remove
            </button>
          </div>
          <div className="form">
            <textarea
              className="textarea"
              rows={2}
              style={{ minHeight: 64 }}
              value={q.question}
              onChange={(e) => changeQuestion(qi, { question: e.target.value })}
              placeholder="Type the question"
              aria-label={`Question ${qi + 1} text`}
              required
            />
            <div className="stack" style={{ gap: 8 }}>
              <span className="hint">Select the correct answer with the circle on the left.</span>
              {q.options.map((opt, oi) => (
                <div key={oi} className="option-row">
                  <input
                    type="radio"
                    name={`correct-${qi}`}
                    checked={q.correctAnswer === oi}
                    onChange={() => changeQuestion(qi, { correctAnswer: oi })}
                    aria-label={`Option ${LETTERS[oi]} is correct`}
                  />
                  <input
                    className="input"
                    value={opt}
                    onChange={(e) => changeOption(qi, oi, e.target.value)}
                    placeholder={`Option ${LETTERS[oi]}`}
                    aria-label={`Question ${qi + 1} option ${LETTERS[oi]}`}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => removeOption(qi, oi)}
                    disabled={q.options.length <= 2}
                    aria-label={`Remove option ${LETTERS[oi]}`}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              {q.options.length < 6 && (
                <div>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => addOption(qi)}>
                    <Plus size={14} /> Add option
                  </button>
                </div>
              )}
            </div>
            <input
              className="input"
              value={q.explanation}
              onChange={(e) => changeQuestion(qi, { explanation: e.target.value })}
              placeholder="Explanation shown after submitting (optional)"
              aria-label={`Question ${qi + 1} explanation`}
            />
          </div>
        </div>
      ))}

      <div>
        <button type="button" className="btn btn-secondary" onClick={() => setQuestions((qs) => [...qs, newQuestion()])}>
          <Plus size={16} /> Add question
        </button>
      </div>

      <div className="sticky-actions">
        <Link to="/admin/quizzes" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : quiz ? 'Save quiz' : 'Create quiz'}
        </button>
      </div>
    </form>

    {generating && (
      <GenerateModal
        subject={form.subject}
        subjectName={subjects.find((s) => s._id === form.subject)?.name}
        onClose={() => setGenerating(false)}
        onGenerated={handleGenerated}
      />
    )}
    </>
  )
}

export default function QuizEditor() {
  const { id } = useParams()
  useTitle(id ? 'Edit quiz' : 'New quiz')
  const subjects = useApi('/subjects')
  const quiz = useApi(id ? `/quizzes/${id}` : null)

  const ready = subjects.data && (!id || quiz.data)
  const error = subjects.error || quiz.error

  return (
    <>
      <Link to="/admin/quizzes" className="back-link">
        <ArrowLeft size={16} /> All quizzes
      </Link>
      <h2 className="page-title mb-4" style={{ fontSize: '1.4rem' }}>
        {id ? 'Edit quiz' : 'Create a quiz'}
      </h2>
      {error ? (
        <ErrorMessage error={error} />
      ) : ready ? (
        <QuizForm key={id ?? 'new'} quiz={quiz.data} subjects={subjects.data} />
      ) : (
        <Loader />
      )}
    </>
  )
}
