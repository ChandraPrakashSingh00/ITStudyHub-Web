import { useState } from 'react'
import { Link } from 'react-router'
import { UserPlus, CircleCheck, ListChecks, MessageSquare, Activity } from 'lucide-react'
import { useApi } from '../../hooks/useApi'
import { useTitle } from '../../hooks/useTitle'
import { Loader, ErrorMessage, EmptyState } from '../../components/ui'
import { LineChart, RankedBars } from '../../components/charts'
import { formatNumber, shortDate, plural } from '../../utils/format'

const RANGES = [7, 30, 90]

const ACTIVITY_SERIES = [
  { key: 'completions', label: 'Resources completed', color: 'var(--series-1)' },
  { key: 'attempts', label: 'Quiz attempts', color: 'var(--series-2)' },
  { key: 'forum', label: 'Doubts + answers', color: 'var(--series-3)' },
]

function Tile({ icon: Icon, tint, value, label }) {
  return (
    <div className="card stat-card">
      <div className={`stat-icon ${tint}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{formatNumber(value)}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  )
}

export default function AdminAnalytics() {
  useTitle('Analytics')
  const [days, setDays] = useState(30)
  const { data, loading, error, reload, refreshing } = useApi(`/admin/analytics?days=${days}`)

  const series = data?.series.map((d) => ({ ...d, forum: d.doubts + d.answers })) ?? []
  const hasActivity = data && Object.values(data.totals).some((v) => v > 0)

  return (
    <div className="stack-lg">
      <div className="row">
        <div className="segmented" role="group" aria-label="Date range">
          {RANGES.map((d) => (
            <button key={d} type="button" className={days === d ? 'active' : ''} onClick={() => setDays(d)}>
              Last {d} days
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorMessage error={error} onRetry={reload} />}
      {loading && !data ? (
        <Loader />
      ) : (
        data && (
          <div className="stack-lg" style={{ opacity: refreshing ? 0.6 : 1, transition: 'opacity 0.15s' }}>
            <div className="grid grid-stats">
              <Tile icon={UserPlus} tint="tint-primary" value={data.totals.signups} label="New sign-ups" />
              <Tile icon={CircleCheck} tint="tint-success" value={data.totals.completions} label="Resources completed" />
              <Tile icon={ListChecks} tint="tint-warning" value={data.totals.attempts} label="Quiz attempts" />
              <Tile icon={MessageSquare} tint="tint-info" value={data.totals.doubts + data.totals.answers} label="Doubts + answers" />
            </div>

            {!hasActivity ? (
              <div className="card">
                <EmptyState icon={Activity} title="No activity in this period">
                  Charts appear once students start completing resources, taking quizzes and posting doubts.
                </EmptyState>
              </div>
            ) : (
              <>
                <div className="card">
                  <div className="card-header">
                    <h2>Active users per day</h2>
                    <span className="small muted">Did at least one study action</span>
                  </div>
                  <div className="card-body">
                    <LineChart
                      data={series}
                      series={[{ key: 'activeUsers', label: 'Active users', color: 'var(--series-1)' }]}
                      label="Active users per day"
                    />
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h2>Learning activity per day</h2>
                  </div>
                  <div className="card-body">
                    <LineChart data={series} series={ACTIVITY_SERIES} label="Learning activity per day" />
                  </div>
                  <details className="data-table">
                    <summary>Show the numbers</summary>
                    <div className="table-wrap">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th className="num">Active users</th>
                            <th className="num">Sign-ups</th>
                            <th className="num">Completed</th>
                            <th className="num">Quiz attempts</th>
                            <th className="num">Doubts</th>
                            <th className="num">Answers</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...data.series].reverse().map((d) => (
                            <tr key={d.date}>
                              <td>{shortDate(d.date)}</td>
                              <td className="num">{d.activeUsers}</td>
                              <td className="num">{d.signups}</td>
                              <td className="num">{d.completions}</td>
                              <td className="num">{d.attempts}</td>
                              <td className="num">{d.doubts}</td>
                              <td className="num">{d.answers}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </div>
              </>
            )}

            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <h2>Most active subjects</h2>
                  <span className="small muted">Completions + quiz attempts</span>
                </div>
                {data.topSubjects.length === 0 ? (
                  <p className="muted small card-body">No subject activity yet.</p>
                ) : (
                  <RankedBars
                    items={data.topSubjects.map((t) => ({
                      key: t.subject._id,
                      label: t.subject.name,
                      value: t.total,
                      detail: `${t.completions} completed, ${plural(t.attempts, 'quiz attempt')}`,
                      to: `/subjects/${t.subject.slug}`,
                    }))}
                  />
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>Most viewed resources</h2>
                  <span className="small muted">All time</span>
                </div>
                {data.topResources.length === 0 ? (
                  <p className="muted small card-body">No resource has been opened yet.</p>
                ) : (
                  <RankedBars
                    items={data.topResources.map((r) => ({
                      key: r._id,
                      label: r.title,
                      value: r.views,
                      detail: r.subject?.name,
                      to: r.subject ? `/subjects/${r.subject.slug}` : undefined,
                    }))}
                  />
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2>Quizzes taken most</h2>
                <span className="small muted">Last {days} days</span>
              </div>
              {data.topQuizzes.length === 0 ? (
                <p className="muted small card-body">No quiz attempts in this period.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Quiz</th>
                        <th className="num">Attempts</th>
                        <th className="num">Average score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topQuizzes.map((q) => (
                        <tr key={q.quiz._id}>
                          <td>
                            <Link to={`/admin/quizzes/${q.quiz._id}/edit`}>{q.quiz.title}</Link>
                          </td>
                          <td className="num">{q.attempts}</td>
                          <td className="num">{q.averagePercentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </div>
  )
}
