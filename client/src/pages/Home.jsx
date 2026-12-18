import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowRight,
  Search,
  Users,
  FileText,
  Star,
  MessagesSquare,
  GraduationCap,
  BriefcaseBusiness,
  BookOpen,
  ListChecks,
  MessageCircleQuestionMark,
  Trophy,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useApi } from '../hooks/useApi'
import { useTitle } from '../hooks/useTitle'
import HeroArt, { HeroWaves } from '../components/HeroArt'
import NoteCard from '../components/NoteCard'
import Recommendations from '../components/Recommendations'
import NoticeWidget from '../components/NoticeWidget'
import { Loader } from '../components/ui'
import { SUBJECT_CATEGORIES } from '../utils/constants'
import { compactNumber, plural } from '../utils/format'

const MAIN_CATEGORIES = SUBJECT_CATEGORIES.filter((c) => c.value !== 'other')

const PRACTICE = [
  { to: '/quizzes', icon: ListChecks, tone: 'violet', title: 'Quizzes', text: 'Timed tests with the right answer and an explanation after you submit.' },
  { to: '/interview', icon: MessagesSquare, tone: 'blue', title: 'Interview prep', text: 'Common technical and HR questions with short model answers.' },
  { to: '/doubts', icon: MessageCircleQuestionMark, tone: 'green', title: 'Doubt forum', text: 'Stuck on a topic? Ask, and classmates or teachers will answer.' },
  { to: '/leaderboard', icon: Trophy, tone: 'amber', title: 'Leaderboard', text: 'Earn points for quizzes and answers and climb the weekly ranks.' },
]

function HeroStats({ stats }) {
  if (!stats) return <div className="hero-stats placeholder" />
  const items = [
    { icon: Users, tone: 'blue', value: compactNumber(stats.students), label: stats.students === 1 ? 'Student' : 'Students' },
    { icon: FileText, tone: 'blue', value: compactNumber(stats.resources.total), label: 'IT Resources' },
    stats.rating.count
      ? { icon: Star, tone: 'orange', value: `${stats.rating.average}/5`, label: 'User Rating' }
      : { icon: ListChecks, tone: 'orange', value: compactNumber(stats.quizzes), label: 'Practice Quizzes' },
  ]
  return (
    <dl className="hero-stats">
      {items.map(({ icon: Icon, tone, value, label }) => (
        <div key={label} className="hero-stat">
          <span className={`hero-stat-icon ${tone}`}>
            <Icon size={30} />
          </span>
          <div>
            <dt className="sr-only">{label}</dt>
            <dd>
              <span className="hero-stat-value">{value}</span>
              <span className="hero-stat-label" aria-hidden="true">
                {label}
              </span>
            </dd>
          </div>
        </div>
      ))}
    </dl>
  )
}

function SectionHead({ title, sub, to, linkText }) {
  return (
    <div className="home-head">
      <div>
        <h2 className="home-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="home-more">
          {linkText} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}

export default function Home() {
  useTitle(null)
  const { user } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { data: stats } = useApi('/stats')
  const notes = useApi('/resources?type=notes&sort=popular&limit=5')
  const noNotes = !notes.loading && !notes.data?.items?.length
  const anyType = useApi(noNotes ? '/resources?sort=popular&limit=5' : null)
  const popular = noNotes ? anyType : notes

  const categoryCount = (value) => stats?.categories.find((c) => c.category === value)?.resources ?? null

  const categories = [
    ...MAIN_CATEGORIES.map((c) => ({
      to: `/subjects?category=${c.value}`,
      icon: c.icon,
      tone: c.tone,
      title: c.label,
      hint: c.hint,
      count: categoryCount(c.value) === null ? null : plural(categoryCount(c.value), 'resource'),
    })),
    {
      to: '/interview',
      icon: BriefcaseBusiness,
      tone: 'green',
      title: 'Interview Preparation',
      hint: 'Questions & Tips',
      count: stats ? plural(stats.interviewQuestions, 'question') : null,
    },
    {
      to: '/notes',
      icon: BookOpen,
      tone: 'blue',
      title: 'Academic Notes',
      hint: 'BCA, MCA, B.Tech',
      count: stats ? plural(stats.resources.notes, 'note') : null,
    },
  ]
  // Put Interview and Academic in the same spots as the design (4th and 6th)
  const ordered = [categories[0], categories[1], categories[2], categories[4], categories[3], categories[5]]

  function search(e) {
    e.preventDefault()
    const term = q.trim()
    if (term.length >= 2) navigate(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <>
      <section className="home-hero">
        <HeroWaves />
        <div className="nav-container hero-grid">
          <div className="hero-copy">
            <span className="hero-chip">
              <GraduationCap size={22} /> Your Complete IT Learning Hub
            </span>
            <p className="hero-kicker">
              Learn. Practice. <span>Grow.</span>
            </p>
            <h1 className="hero-brand">
              ITStudy
              <span className="hero-brand-hub">
                Hub
                <svg className="hero-underline" viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M6 24C70 12 150 6 234 8" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                  <path d="M60 28C110 20 160 17 214 18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="hero-sub">
              Get the best IT notes, tutorials, interview questions and study resources — all in one place!
            </p>

            <form className="hero-search" onSubmit={search} role="search">
              <Search size={20} className="muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search notes, subjects, or topics..."
                aria-label="Search ITStudyHub"
                maxLength={100}
              />
              <button type="submit" className="btn btn-primary">
                Search <ArrowRight size={16} />
              </button>
            </form>

            <HeroStats stats={stats} />
          </div>
          <HeroArt />
        </div>
      </section>

      <div className="nav-container home-body">
        <section className="home-section">
          <SectionHead title="Explore IT Categories" to="/subjects" linkText="View All Categories" />
          <div className="category-grid">
            {ordered.map(({ to, icon: Icon, tone, title, hint, count }) => (
              <Link key={title} to={to} className="category-card" title={count ?? undefined}>
                <span className={`category-glyph glyph-${tone}`}>
                  <Icon size={36} strokeWidth={1.9} />
                </span>
                <span className="category-name">{title}</span>
                <span className="category-hint">{hint}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section">
          <SectionHead
            title={noNotes ? 'Popular Resources' : 'Popular Notes'}
            to={noNotes ? '/library?sort=popular' : '/notes?sort=popular'}
            linkText={noNotes ? 'View All Resources' : 'View All Notes'}
          />
          {popular.loading ? (
            <Loader />
          ) : popular.data?.items?.length ? (
            <div className="note-grid">
              {popular.data.items.map((r) => (
                <NoteCard key={r._id} resource={r} />
              ))}
            </div>
          ) : (
            <p className="muted">Notes will show up here once teachers add them.</p>
          )}
        </section>

        {user && (
          <section className="home-section">
            <Recommendations title="Aapke liye: recommended for you" />
          </section>
        )}

        <section className="home-section">
          <NoticeWidget limit={3} />
        </section>

        <section className="home-section">
          <SectionHead title="Practice and prepare" sub="Go beyond reading: test yourself and get ready for placements." />
          <div className="practice-grid">
            {PRACTICE.map(({ to, icon: Icon, tone, title, text }) => (
              <Link key={to} to={to} className="practice-card">
                <span className={`category-icon tone-${tone}`}>
                  <Icon size={22} />
                </span>
                <span>
                  <span className="practice-title">
                    {title} <ArrowRight size={15} />
                  </span>
                  <span className="practice-text">{text}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {!user && (
          <section className="cta-band">
            <h2>Start studying smarter today</h2>
            <p>Create a free account to track your progress, take quizzes and ask doubts.</p>
            <Link to="/register" className="btn btn-white btn-lg">
              Create your account <ArrowRight size={18} />
            </Link>
          </section>
        )}
      </div>
    </>
  )
}
