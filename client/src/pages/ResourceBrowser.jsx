import { useState } from 'react'
import { NavLink, useSearchParams } from 'react-router'
import { Search, Library as LibraryIcon, FileText, ScrollText, CirclePlay } from 'lucide-react'
import { qs } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useDebounce } from '../hooks/useDebounce'
import { useTitle } from '../hooks/useTitle'
import { useCompleted } from '../hooks/useCompleted'
import ResourceItem from '../components/ResourceItem'
import PageBanner from '../components/PageBanner'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../components/ui'
import { RESOURCE_TYPES, RESOURCE_SORTS, SUBJECT_CATEGORIES, subjectCategory } from '../utils/constants'
import { plural } from '../utils/format'

const KINDS = {
  library: {
    title: 'Library',
    subtitle: 'All notes, previous year papers and tutorials in one place.',
    icon: LibraryIcon,
    tone: 'blue',
    noun: 'resource',
  },
  notes: {
    title: 'Notes',
    subtitle: 'Subject-wise notes for BCA, MCA and B.Tech. Read online or download.',
    icon: FileText,
    tone: 'orange',
    type: 'notes',
    noun: 'note',
  },
  papers: {
    title: 'Previous Year Papers',
    subtitle: 'Practise with real exam papers. Filter by subject and year.',
    icon: ScrollText,
    tone: 'amber',
    type: 'paper',
    noun: 'paper',
  },
  tutorials: {
    title: 'Tutorials',
    subtitle: 'Hand-picked guides, references and videos for every topic.',
    icon: CirclePlay,
    tone: 'green',
    type: 'tutorial',
    noun: 'tutorial',
  },
}

const TYPE_LINKS = [
  { to: '/library', label: 'Everything' },
  { to: '/notes', label: 'Notes' },
  { to: '/papers', label: 'Papers' },
  { to: '/tutorials', label: 'Tutorials' },
]

const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 10 }, (_, i) => THIS_YEAR - i)

function Browser({ kind, category, initialSort }) {
  const config = KINDS[kind]
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [type, setType] = useState('')
  const [year, setYear] = useState('')
  const [sort, setSort] = useState(initialSort)
  const [page, setPage] = useState(1)
  const query = useDebounce(search.trim())
  const fixedType = config.type

  const subjects = useApi(`/subjects${qs({ category })}`)
  const { data, loading, error, reload } = useApi(
    `/resources${qs({ search: query, category: subject ? '' : category, subject, type: fixedType || type, year, sort, page })}`,
  )
  const { enabled, completed, toggle } = useCompleted()

  // Any filter change goes back to page 1
  const onFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const filtered = Boolean(query || subject || type || year || category)

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            className="input"
            type="search"
            placeholder={`Search ${config.noun}s by title or description...`}
            value={search}
            onChange={onFilter(setSearch)}
            aria-label={`Search ${config.noun}s`}
          />
        </div>
        <select className="select" value={subject} onChange={onFilter(setSubject)} aria-label="Filter by subject">
          <option value="">All subjects</option>
          {subjects.data?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        {!fixedType && (
          <select className="select" value={type} onChange={onFilter(setType)} aria-label="Filter by type">
            <option value="">All types</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.plural}
              </option>
            ))}
          </select>
        )}
        {kind === 'papers' && (
          <select className="select" value={year} onChange={onFilter(setYear)} aria-label="Filter by year">
            <option value="">Any year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        )}
        <select className="select" value={sort} onChange={onFilter(setSort)} aria-label="Sort by">
          {RESOURCE_SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <ErrorMessage error={error} onRetry={reload} />
      {loading ? (
        <Loader />
      ) : data?.items.length === 0 ? (
        <EmptyState icon={config.icon} title={`No ${config.noun}s found`}>
          {filtered ? 'Try another search or remove a filter.' : `${config.title} will show up here once teachers add them.`}
        </EmptyState>
      ) : (
        data && (
          <>
            <p className="small muted mb-3">{plural(data.total, config.noun)}</p>
            <div className="card">
              {data.items.map((r) => (
                <ResourceItem
                  key={r._id}
                  resource={r}
                  showSubject
                  completed={completed.has(r._id)}
                  onToggle={enabled ? toggle : undefined}
                />
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}
    </>
  )
}

// /library, /notes, /papers and /tutorials. ?category= and ?sort= come from the menu and home page.
export default function ResourceBrowser({ kind }) {
  const config = KINDS[kind]
  const [params, setParams] = useSearchParams()
  const category = SUBJECT_CATEGORIES.some((c) => c.value === params.get('category')) ? params.get('category') : ''
  const sort = RESOURCE_SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'newest'
  useTitle(category ? `${subjectCategory(category).short} ${config.title.toLowerCase()}` : config.title)

  function pickCategory(value) {
    const next = new URLSearchParams(params)
    if (value) next.set('category', value)
    else next.delete('category')
    setParams(next)
  }

  return (
    <>
      <PageBanner
        icon={config.icon}
        tone={config.tone}
        title={category ? `${config.title}: ${subjectCategory(category).label}` : config.title}
        subtitle={config.subtitle}
      >
        <nav className="type-tabs" aria-label="Resource type">
          {TYPE_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to + (category ? `?category=${category}` : '')} className="type-tab">
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="chip-row" role="group" aria-label="Category">
          <button type="button" className={`chip ${!category ? 'active' : ''}`} aria-pressed={!category} onClick={() => pickCategory('')}>
            All categories
          </button>
          {SUBJECT_CATEGORIES.map(({ value, short, icon: Icon }) => (
            <button
              key={value}
              type="button"
              className={`chip ${category === value ? 'active' : ''}`}
              aria-pressed={category === value}
              onClick={() => pickCategory(value)}
            >
              <Icon size={14} /> {short}
            </button>
          ))}
        </div>
      </PageBanner>

      {/* key: a new category or sort from the URL starts the filters again */}
      <Browser key={`${category}|${sort}`} kind={kind} category={category} initialSort={sort} />
    </>
  )
}
