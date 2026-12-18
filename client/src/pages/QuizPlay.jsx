import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ListChecks,
  Trophy,
  RotateCcw,
  Check,
  X,
  Timer,
  Dumbbell,
  Shuffle,
  CircleMinus,
} from 'lucide-react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import { useToast } from '../hooks/useToast'
import { Loader, ErrorMessage, EmptyState, DifficultyBadge, ProgressBar } from '../components/ui'
import { UpgradeCard } from '../components/PlanBadge'
import { formatClock, formatDuration, plural, timeAgo } from '../utils/format'

const LETTERS = 'ABCDEF'

function scoreMessage(pct) {
  if (pct === 100) return { text: 'Perfect score!', color: 'var(--success)' }
  if (pct >= 80) return { text: 'Excellent work!', color: 'var(--success)' }
  if (pct >= 50) return { text: 'Good effort, keep going!', color: 'var(--warning)' }
  return { text: 'Keep practising, you will get there.', color: 'var(--danger)' }
}

function shuffled(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const range = (n) => Array.from({ length: n }, (_, i) => i)

export default function QuizPlay() {
  const { id } = useParams()
  const toast = useToast()
  const { data: quiz, loading, error, reload } = useApi(`/quizzes/${id}`)
  const attempts = useApi(`/quizzes/${id}/attempts`)
  useTitle(quiz?.title)

  const [phase, setPhase] = useState('intro') // intro | playing | result
  const [practice, setPractice] = useState(false)
  // order[pos] = original question index; optionOrder[qi][pos] = original option index
  const [order, setOrder] = useState([])
  const [optionOrder, setOptionOrder] = useState([])
  const [answers, setAnswers] = useState([]) // by original question index, original option index
  const [feedback, setFeedback] = useState({}) // practice: qi -> { correct, correctAnswer, explanation }
  const [checking, setChecking] = useState(false)
  const [current, setCurrent] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const timeLimit = !practice && quiz?.durationMinutes ? quiz.durationMinutes * 60 : null

  async function submit() {
    if (submitting) return
    setSubmitting(true)
    try {
      const res = await api.post(`/quizzes/${id}/attempts`, { answers, timeTakenSeconds: elapsed })
      setResult(res)
      setPhase('result')
      attempts.reload()
      window.scrollTo(0, 0)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Clock shown on screen
  useEffect(() => {
    if (phase !== 'playing') return
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [phase])

  // Auto-submit when the time limit is reached
  const onTimeUp = useEffectEvent(() => {
    toast.error("Time's up! Your answers were submitted.")
    submit()
  })
  useEffect(() => {
    if (phase !== 'playing' || !timeLimit) return
    const timer = setTimeout(() => onTimeUp(), timeLimit * 1000)
    return () => clearTimeout(timer)
  }, [phase, timeLimit])

  if (loading) return <Loader />
  if (error?.status === 404) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Quiz not found"
        action={<Link to="/quizzes" className="btn btn-primary">See all quizzes</Link>}
      />
    )
  }
  if (error?.status === 402) {
    return (
      <div className="narrow-page">
        <UpgradeCard tier={/premium/i.test(error.message) ? 'premium' : 'pro'} title="This quiz is part of a paid plan">
          {error.message}
        </UpgradeCard>
      </div>
    )
  }
  if (error) return <ErrorMessage error={error} onRetry={reload} />
  if (!quiz) return null

  const total = quiz.questions.length
  const answeredCount = answers.filter((a) => a !== null).length

  function start(practiceMode = false) {
    setPractice(practiceMode)
    setOrder(quiz.shuffleQuestions ? shuffled(range(total)) : range(total))
    setOptionOrder(quiz.questions.map((q) => (quiz.shuffleOptions ? shuffled(range(q.options.length)) : range(q.options.length))))
    setAnswers(Array(total).fill(null))
    setFeedback({})
    setCurrent(0)
    setElapsed(0)
    setResult(null)
    setPhase('playing')
    window.scrollTo(0, 0)
  }

  // ---------- Intro ----------
  if (phase === 'intro') {
    const previous = attempts.data ?? []
    const best = previous.length ? Math.max(...previous.map((a) => a.percentage)) : null
    return (
      <div className="quiz-shell">
        <Link to="/quizzes" className="back-link">
          <ArrowLeft size={16} /> All quizzes
        </Link>
        <div className="card">
          <div className="card-body stack-lg" style={{ padding: 28 }}>
            <div className="stack">
              <div className="row">
                {quiz.subject && <span className="badge badge-primary">{quiz.subject.name}</span>}
                <DifficultyBadge level={quiz.difficulty} />
              </div>
              <h1 className="page-title">{quiz.title}</h1>
              {quiz.description && <p className="muted">{quiz.description}</p>}
              <div className="meta">
                <span>
                  <ListChecks size={15} /> {plural(total, 'question')}
                </span>
                <span>
                  <Clock size={15} /> {quiz.durationMinutes ? `${quiz.durationMinutes} minutes` : 'No time limit'}
                </span>
                {quiz.negativeMarking > 0 && (
                  <span className="text-danger">
                    <CircleMinus size={15} /> -{quiz.negativeMarking} per wrong answer
                  </span>
                )}
                {(quiz.shuffleQuestions || quiz.shuffleOptions) && (
                  <span>
                    <Shuffle size={15} /> Shuffled
                  </span>
                )}
              </div>
            </div>

            <ul className="rules">
              <li>Each question has one correct answer.</li>
              <li>You can move between questions and change answers before submitting.</li>
              {quiz.negativeMarking > 0 ? (
                <li>
                  A wrong answer costs <strong>{quiz.negativeMarking}</strong> marks. Skipping a question costs nothing,
                  so do not guess blindly.
                </li>
              ) : (
                <li>There is no negative marking, so answer every question.</li>
              )}
              {quiz.durationMinutes && <li>Your answers are submitted automatically when the time runs out.</li>}
              <li>You will see the correct answers and explanations at the end.</li>
              {quiz.allowPractice && (
                <li>
                  <strong>Practice mode</strong>: no timer, check each answer right away, and nothing is saved.
                </li>
              )}
            </ul>

            {previous.length > 0 && (
              <div className="alert alert-info">
                <Trophy size={18} />
                <div>
                  Best score <strong>{best}%</strong> from {plural(previous.length, 'attempt')}. Last attempt{' '}
                  {timeAgo(previous[0].createdAt)}.
                </div>
              </div>
            )}

            <div className="row">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => start(false)}>
                {previous.length ? 'Try again' : 'Start quiz'} <ArrowRight size={18} />
              </button>
              {quiz.allowPractice && (
                <button type="button" className="btn btn-secondary btn-lg" onClick={() => start(true)}>
                  <Dumbbell size={18} /> Practice mode
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ---------- Result (exam mode) ----------
  if (phase === 'result' && result) {
    const msg = scoreMessage(result.percentage)
    return (
      <div className="quiz-shell stack-lg">
        <div className="card">
          <div className="card-body" style={{ padding: 32, textAlign: 'center' }}>
            <div className="score-ring" style={{ '--pct': result.percentage, '--ring-color': msg.color }}>
              <div className="score-ring-inner">{result.percentage}%</div>
            </div>
            <h1 className="page-title">{msg.text}</h1>
            <p className="muted mt-2">
              Score <strong>{result.score}</strong> out of <strong>{result.total}</strong> in {formatDuration(elapsed)}
              {result.negativeMarking > 0 && ` (-${result.negativeMarking} per wrong answer)`}.
            </p>
            <div className="row mt-3" style={{ justifyContent: 'center' }}>
              <span className="badge badge-success">
                <Check size={12} /> {result.correct} correct
              </span>
              <span className="badge badge-danger">
                <X size={12} /> {result.wrong} wrong
              </span>
              <span className="badge">{result.skipped} skipped</span>
            </div>
            <div className="row mt-4" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={() => start(false)}>
                <RotateCcw size={16} /> Try again
              </button>
              {quiz.allowPractice && (
                <button type="button" className="btn btn-secondary" onClick={() => start(true)}>
                  <Dumbbell size={16} /> Practice
                </button>
              )}
              <Link to="/quizzes" className="btn btn-secondary">
                More quizzes
              </Link>
              <Link to="/dashboard" className="btn btn-ghost">
                My progress
              </Link>
            </div>
          </div>
        </div>

        <h2 className="section-title">Review answers</h2>
        {order.map((qi, pos) => {
          const r = result.results[qi]
          return (
            <div key={r.questionId} className="card">
              <div className="card-body">
                <div className="row">
                  <span className="small muted bold">Question {pos + 1}</span>
                  {r.isCorrect ? (
                    <span className="badge badge-success">
                      <Check size={12} /> Correct
                    </span>
                  ) : r.yourAnswer === null ? (
                    <span className="badge">Skipped</span>
                  ) : (
                    <span className="badge badge-danger">
                      <X size={12} /> Wrong
                    </span>
                  )}
                </div>
                <p className="question-text" style={{ fontSize: '1.05rem' }}>
                  {r.question}
                </p>
                <div className="options">
                  {optionOrder[qi].map((oi, d) => {
                    const isCorrect = oi === r.correctAnswer
                    const isYours = oi === r.yourAnswer
                    const cls = isCorrect ? 'correct' : isYours ? 'wrong' : ''
                    return (
                      <div key={oi} className={`option ${cls}`}>
                        <span className="option-letter">{LETTERS[d]}</span>
                        <span>{r.options[oi]}</span>
                        {isCorrect && <span className="option-note text-success">Correct answer</span>}
                        {isYours && !isCorrect && <span className="option-note text-danger">Your answer</span>}
                      </div>
                    )
                  })}
                </div>
                {r.explanation && <div className="explanation">{r.explanation}</div>}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // ---------- Practice summary ----------
  if (phase === 'practice-done') {
    const checked = Object.values(feedback)
    const right = checked.filter((f) => f.correct).length
    const pct = checked.length ? Math.round((right / checked.length) * 100) : 0
    const msg = scoreMessage(pct)
    return (
      <div className="quiz-shell">
        <div className="card">
          <div className="card-body" style={{ padding: 32, textAlign: 'center' }}>
            <div className="score-ring" style={{ '--pct': pct, '--ring-color': msg.color }}>
              <div className="score-ring-inner">{pct}%</div>
            </div>
            <h1 className="page-title">Practice finished</h1>
            <p className="muted mt-2">
              You got <strong>{right}</strong> of <strong>{checked.length}</strong> checked questions right. Practice
              results are not saved.
            </p>
            <div className="row mt-4" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={() => start(false)}>
                Take the real quiz <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => start(true)}>
                <RotateCcw size={16} /> Practice again
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ---------- Playing ----------
  const qi = order[current]
  const question = quiz.questions[qi]
  const remaining = timeLimit ? timeLimit - elapsed : null
  const isLast = current === total - 1
  const checkedHere = feedback[qi]

  function choose(originalOption) {
    if (checkedHere) return
    setAnswers((prev) => prev.map((a, i) => (i === qi ? originalOption : a)))
  }

  async function checkAnswer() {
    setChecking(true)
    try {
      const res = await api.post(`/quizzes/${id}/check`, { questionId: question._id, answer: answers[qi] })
      setFeedback((f) => ({ ...f, [qi]: res }))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setChecking(false)
    }
  }

  function handleSubmitClick() {
    if (practice) {
      setPhase('practice-done')
      return
    }
    const unanswered = total - answeredCount
    if (unanswered > 0 && !window.confirm(`You have ${plural(unanswered, 'unanswered question')}. Submit anyway?`)) return
    submit()
  }

  return (
    <div className="quiz-shell">
      <div className="quiz-top">
        <div>
          <div className="small muted">
            {quiz.title}
            {practice && (
              <span className="badge badge-info" style={{ marginLeft: 8 }}>
                <Dumbbell size={12} /> Practice
              </span>
            )}
          </div>
          <div className="bold">
            Question {current + 1} of {total}
          </div>
        </div>
        {remaining !== null ? (
          <span className={`timer ${remaining <= 30 ? 'low' : ''}`} aria-label="Time left">
            <Timer size={16} /> {formatClock(remaining)}
          </span>
        ) : (
          <span className="timer" aria-label="Time taken">
            <Clock size={16} /> {formatClock(elapsed)}
          </span>
        )}
      </div>
      <ProgressBar value={(answeredCount / total) * 100} label="Questions answered" />

      <div className="card mt-3">
        <div className="card-body" style={{ padding: 24 }}>
          <p className="question-text">{question.question}</p>
          <div className="options" role="radiogroup" aria-label={`Options for question ${current + 1}`}>
            {optionOrder[qi].map((oi, d) => {
              const selected = answers[qi] === oi
              let cls = selected ? 'selected' : ''
              if (checkedHere) {
                if (oi === checkedHere.correctAnswer) cls = 'correct'
                else if (selected) cls = 'wrong'
              }
              return (
                <button
                  key={oi}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`option ${cls}`}
                  onClick={() => choose(oi)}
                  disabled={Boolean(checkedHere)}
                >
                  <span className="option-letter">{LETTERS[d]}</span>
                  <span>{question.options[oi]}</span>
                  {checkedHere && oi === checkedHere.correctAnswer && (
                    <span className="option-note text-success">Correct answer</span>
                  )}
                </button>
              )
            })}
          </div>

          {practice && (
            <div className="mt-3">
              {checkedHere ? (
                <div className={`alert ${checkedHere.correct ? 'alert-info' : 'alert-error'}`}>
                  {checkedHere.correct ? <Check size={18} /> : <X size={18} />}
                  <div>
                    <strong>{checkedHere.correct ? 'Correct!' : 'Not quite.'}</strong>
                    {checkedHere.explanation && <div className="mt-1">{checkedHere.explanation}</div>}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={checkAnswer}
                  disabled={answers[qi] === null || checking}
                >
                  {checking ? 'Checking...' : 'Check answer'}
                </button>
              )}
            </div>
          )}

          <div className="quiz-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrent((c) => c - 1)}
              disabled={current === 0}
            >
              <ArrowLeft size={16} /> Previous
            </button>
            {isLast ? (
              <button type="button" className="btn btn-primary" onClick={handleSubmitClick} disabled={submitting}>
                {practice ? 'Finish practice' : submitting ? 'Submitting...' : 'Submit quiz'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
                Next <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="row mt-3" style={{ justifyContent: 'space-between' }}>
        <div className="qnav" aria-label="Jump to question">
          {order.map((q, pos) => (
            <button
              key={q}
              type="button"
              className={`${answers[q] !== null ? 'answered' : ''} ${pos === current ? 'current' : ''}`}
              onClick={() => setCurrent(pos)}
              aria-label={`Question ${pos + 1}${answers[q] !== null ? ', answered' : ''}`}
            >
              {pos + 1}
            </button>
          ))}
        </div>
        {!isLast && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleSubmitClick} disabled={submitting}>
            {practice ? 'Finish practice' : 'Submit now'}
          </button>
        )}
      </div>
    </div>
  )
}
