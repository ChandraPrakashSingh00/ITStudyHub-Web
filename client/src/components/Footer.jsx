import { Link } from 'react-router'
import { Mail, ArrowRight } from 'lucide-react'
import { LogoMark } from './Logo'

const YEAR = new Date().getFullYear()

const COLUMNS = [
  {
    title: 'Study',
    links: [
      { to: '/notes', label: 'Notes' },
      { to: '/papers', label: 'Previous papers' },
      { to: '/tutorials', label: 'Tutorials' },
      { to: '/subjects', label: 'Subjects' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { to: '/interview', label: 'Interview prep' },
      { to: '/quizzes', label: 'Quizzes' },
      { to: '/doubts', label: 'Doubt forum' },
      { to: '/leaderboard', label: 'Leaderboard' },
    ],
  },
  {
    title: 'ITStudyHub',
    links: [
      { to: '/about', label: 'About us' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/notices', label: 'Notice board' },
      { to: '/contact', label: 'Contact' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="nav-container footer-grid">
        <div className="footer-about">
          <Link to="/" className="footer-brand">
            <LogoMark size={36} />
            <span>
              ITStudy<span className="brand-hub">Hub</span>
            </span>
          </Link>
          <p>Notes, tutorials, interview questions and practice tests for IT students, all in one place.</p>
          <Link to="/contact" className="footer-contact">
            <Mail size={16} /> Send us a message <ArrowRight size={14} />
          </Link>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} className="footer-col" aria-label={col.title}>
            <h3>{col.title}</h3>
            {col.links.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="nav-container footer-bottom">
        <span>© {YEAR} ITStudyHub</span>
        <span>Learn. Practice. Grow.</span>
      </div>
    </footer>
  )
}
