import { Link } from 'react-router'
import {
  ArrowRight,
  Target,
  HeartHandshake,
  GraduationCap,
  FileText,
  ScrollText,
  CirclePlay,
  ListChecks,
  MessagesSquare,
  MessageCircleQuestionMark,
  ChartColumn,
  UserPlus,
  BookOpen,
  Rocket,
  Presentation,
} from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import { formatNumber } from '../utils/format'

const VALUES = [
  { icon: Target, tone: 'orange', title: 'Exam and placement focused', text: 'Everything is organised by subject and semester, with papers and interview questions that match what you will actually face.' },
  { icon: HeartHandshake, tone: 'blue', title: 'Built with teachers', text: 'Teachers upload notes, create quizzes and answer doubts, so the material stays accurate and up to date.' },
  { icon: GraduationCap, tone: 'green', title: 'Free for students', text: 'Create an account and use every note, paper, quiz and forum thread. No paywalls between you and your syllabus.' },
]

const FEATURES = [
  { icon: FileText, title: 'Subject-wise notes', to: '/notes' },
  { icon: ScrollText, title: 'Previous year papers', to: '/papers' },
  { icon: CirclePlay, title: 'Tutorials and references', to: '/tutorials' },
  { icon: MessagesSquare, title: 'Interview questions', to: '/interview' },
  { icon: ListChecks, title: 'Quizzes with explanations', to: '/quizzes' },
  { icon: MessageCircleQuestionMark, title: 'Doubt forum', to: '/doubts' },
  { icon: ChartColumn, title: 'Progress tracking', to: '/dashboard' },
  { icon: Presentation, title: 'Notice board', to: '/notices' },
]

const STEPS = [
  { icon: UserPlus, title: 'Create your account', text: 'Add your course and semester so we can suggest the right subjects.' },
  { icon: BookOpen, title: 'Pick a subject', text: 'Open its notes, papers and tutorials, and mark topics done as you go.' },
  { icon: Rocket, title: 'Practise and grow', text: 'Take quizzes, ask doubts, prepare for interviews and climb the leaderboard.' },
]

export default function About() {
  useTitle('About us')
  const { user } = useAuth()
  const { data: stats } = useApi('/stats')

  const numbers = stats
    ? [
        { value: stats.subjects, label: 'Subjects' },
        { value: stats.resources.total, label: 'Notes, papers & tutorials' },
        { value: stats.quizzes, label: 'Quizzes' },
        { value: stats.interviewQuestions, label: 'Interview questions' },
        { value: stats.doubtsSolved, label: 'Doubts solved' },
      ]
    : []

  return (
    <>
      <section className="about-hero">
        <div className="nav-container">
          <span className="hero-chip">About ITStudyHub</span>
          <h1 className="about-title">
            Helping IT students <span>learn, practise and grow</span>
          </h1>
          <p className="hero-sub">
            ITStudyHub brings notes, previous year papers, tutorials, quizzes, interview preparation and a doubt forum
            together for BCA, MCA, B.Tech and other IT students, so you spend less time searching and more time learning.
          </p>
          {numbers.length > 0 && (
            <dl className="about-numbers">
              {numbers.map((n) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>{formatNumber(n.value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="nav-container home-body">
        <section className="home-section">
          <div className="home-head">
            <h2 className="home-title">What we believe</h2>
          </div>
          <div className="values-grid">
            {VALUES.map(({ icon: Icon, tone, title, text }) => (
              <div key={title} className="value-card">
                <span className={`category-icon tone-${tone}`}>
                  <Icon size={24} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="home-head">
            <h2 className="home-title">What you get</h2>
          </div>
          <div className="feature-pills">
            {FEATURES.map(({ icon: Icon, title, to }) => (
              <Link key={title} to={to} className="feature-pill">
                <Icon size={18} /> {title}
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="home-head">
            <h2 className="home-title">How it works</h2>
          </div>
          <ol className="steps">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="step">
                <span className="step-num">{i + 1}</span>
                <Icon size={24} className="step-icon" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="cta-band">
          <h2>{user ? 'Got an idea for ITStudyHub?' : 'Join ITStudyHub today'}</h2>
          <p>
            {user
              ? 'Tell us what subject, feature or resource would help you most.'
              : 'Create a free account to track your progress, take quizzes and ask doubts.'}
          </p>
          <Link to={user ? '/contact' : '/register'} className="btn btn-white btn-lg">
            {user ? 'Contact us' : 'Create your account'} <ArrowRight size={18} />
          </Link>
        </section>
      </div>
    </>
  )
}
