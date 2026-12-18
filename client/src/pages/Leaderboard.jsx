import { useState } from 'react'
import { Trophy, Flame, Info } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState, Avatar } from '../components/ui'

const PERIODS = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'all', label: 'All time' },
]

const RANK_CLASS = { 1: 'gold', 2: 'silver', 3: 'bronze' }

function LeaderRow({ row, me }) {
  return (
    <div className={`leader-row ${me ? 'me' : ''}`}>
      <span className={`rank ${RANK_CLASS[row.rank] ?? ''}`}>{row.rank}</span>
      <div className="row" style={{ gap: 10, flexWrap: 'nowrap', minWidth: 0 }}>
        <Avatar name={row.user.name} size="sm" />
        <div style={{ minWidth: 0 }}>
          <div className="bold small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {row.user.name} {me && <span className="badge badge-primary">You</span>}
          </div>
          <div className="xs muted">
            {[row.user.course, row.user.semester && `Sem ${row.user.semester}`].filter(Boolean).join(' · ') || 'Student'}
            {' · '}
            {row.completed} done · {row.quizzes} quizzes · {row.answers} answers
          </div>
        </div>
      </div>
      <span className="small muted hide-sm" title="Current streak">
        {row.streak > 0 && (
          <>
            <Flame size={14} className="streak-flame" /> {row.streak}d
          </>
        )}
      </span>
      <span className="points">{row.points} pts</span>
    </div>
  )
}

export default function Leaderboard() {
  useTitle('Leaderboard')
  const [period, setPeriod] = useState('week')
  const { data, loading, error, reload } = useApi(`/leaderboard?period=${period}&limit=50`)
  const meInList = data?.me && data.items.some((r) => r.user._id === data.me.user._id)

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle">Study, take quizzes and help classmates to earn points.</p>
        </div>
        <div className="segmented">
          {PERIODS.map((p) => (
            <button key={p.value} type="button" className={period === p.value ? 'active' : ''} onClick={() => setPeriod(p.value)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : (
        <div className="stack-lg">
          {data.items.length === 0 ? (
            <div className="card">
              <EmptyState icon={Trophy} title="No points yet for this period">
                Complete a resource or take a quiz to get on the board.
              </EmptyState>
            </div>
          ) : (
            <div className="card">
              {data.items.map((row) => (
                <LeaderRow key={row.user._id} row={row} me={row.user._id === data.me?.user._id} />
              ))}
              {data.me && !meInList && (
                <>
                  <div className="menu-sep" />
                  <LeaderRow row={data.me} me />
                </>
              )}
            </div>
          )}

          <div className="alert alert-info">
            <Info size={18} />
            <div>
              <strong>How points work:</strong> {data.rules.completed} per resource completed, up to 10 per quiz (your best
              score ÷ 10), {data.rules.answer} per answer and {data.rules.accepted} when your answer is accepted. Equal
              points share a rank.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
