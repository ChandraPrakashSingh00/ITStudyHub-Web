import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Search, BookOpen } from 'lucide-react'
import { qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useDebounce } from '../hooks/useDebounce'
import { useTitle } from '../hooks/useTitle'
import SubjectCard from '../components/SubjectCard'
import PageBanner from '../components/PageBanner'
import { Loader, ErrorMessage, EmptyState } from '../components/ui'
import { SUBJECT_CATEGORIES, subjectCategory } from '../utils/constants'

export default function Subjects() {
  const [params, setParams] = useSearchParams()
  const category = SUBJECT_CATEGORIES.some((c) => c.value === params.get('category')) ? params.get('category') : ''
  useTitle(category ? subjectCategory(category).label : 'Subjects')
  const [search, setSearch] = useState('')
  const query = useDebounce(search.trim())
  const { data: subjects, loading, error, reload } = useApi(`/subjects${qs({ search: query })}`)

  const counts = new Map()
  for (const s of subjects ?? []) counts.set(s.category || 'other', (counts.get(s.category || 'other') ?? 0) + 1)
  const groups = SUBJECT_CATEGORIES.filter((c) => (category ? c.value === category : true))
    .map((c) => ({ ...c, items: (subjects ?? []).filter((s) => (s.category || 'other') === c.value) }))
    .filter((g) => g.items.length > 0)

  function pickCategory(value) {
    const next = new URLSearchParams(params)
    if (value) next.set('category', value)
    else next.delete('category')
    setParams(next)
  }

  return (
    <>
      <PageBanner
        icon={BookOpen}
        tone="blue"
        title={category ? subjectCategory(category).label : 'Subjects'}
        subtitle="Notes, previous papers, tutorials and quizzes for each subject."
      >
        <div className="chip-row" role="group" aria-label="Category">
          <button type="button" className={`chip ${!category ? 'active' : ''}`} aria-pressed={!category} onClick={() => pickCategory('')}>
            All <span className="count">{subjects?.length ?? 0}</span>
          </button>
          {SUBJECT_CATEGORIES.filter((c) => counts.get(c.value) || c.value !== 'other').map(({ value, short, icon: Icon }) => (
            <button
              key={value}
              type="button"
              className={`chip ${category === value ? 'active' : ''}`}
              aria-pressed={category === value}
              onClick={() => pickCategory(value)}
            >
              <Icon size={14} /> {short} <span className="count">{counts.get(value) ?? 0}</span>
            </button>
          ))}
        </div>
      </PageBanner>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder="Search subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search subjects"
          />
        </div>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : groups.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects found">
          {query || category ? 'Try a different search or category.' : 'Subjects will show up here once an admin adds them.'}
        </EmptyState>
      ) : (
        <div className="stack-lg">
          {groups.map(({ value, label, hint, icon: Icon, tone, items }) => (
            <section key={value} aria-labelledby={`cat-${value}`}>
              <div className="group-head">
                <span className={`group-icon tone-${tone}`}>
                  <Icon size={18} />
                </span>
                <h2 id={`cat-${value}`}>{label}</h2>
                <span className="muted small">{hint}</span>
              </div>
              <div className="grid grid-cards">
                {items.map((s) => (
                  <SubjectCard key={s._id} subject={s} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  )
}
