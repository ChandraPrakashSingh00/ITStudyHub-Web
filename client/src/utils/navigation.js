import {
  FileText,
  ScrollText,
  BookOpen,
  Library,
  CirclePlay,
  MessagesSquare,
  ListChecks,
  MessageCircleQuestionMark,
  Trophy,
  House,
} from 'lucide-react'
import { SUBJECT_CATEGORIES, INTERVIEW_TOPICS } from './constants'

const MAIN_CATEGORIES = SUBJECT_CATEGORIES.filter((c) => c.value !== 'other')

// Main menu. Items with `items` open a dropdown; `match` = paths that mark the item as active.
export const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: House },
  {
    label: 'Notes',
    match: ['/notes', '/papers', '/subjects', '/library', '/saved'],
    items: [
      { to: '/notes', label: 'All notes', desc: 'Subject-wise notes to read or download', icon: FileText },
      { to: '/papers', label: 'Previous year papers', desc: 'Past exam papers, filter by year', icon: ScrollText },
      { to: '/subjects', label: 'Browse subjects', desc: 'Everything for one subject in one place', icon: BookOpen },
      { to: '/library', label: 'Full library', desc: 'Notes, papers and tutorials together', icon: Library },
    ],
    extra: {
      title: 'Notes by category',
      links: MAIN_CATEGORIES.map((c) => ({ to: `/notes?category=${c.value}`, label: c.short })),
    },
  },
  {
    label: 'Tutorials',
    match: ['/tutorials'],
    items: [
      { to: '/tutorials', label: 'All tutorials', desc: 'Hand-picked guides and references', icon: CirclePlay },
      ...MAIN_CATEGORIES.map((c) => ({ to: `/tutorials?category=${c.value}`, label: c.label, desc: c.hint, icon: c.icon })),
    ],
  },
  {
    label: 'Interview Prep',
    match: ['/interview'],
    items: [
      { to: '/interview', label: 'All questions', desc: 'Common questions with model answers', icon: MessagesSquare },
      ...INTERVIEW_TOPICS.map((t) => ({ to: `/interview?topic=${t.value}`, label: t.label, icon: t.icon })),
    ],
  },
  {
    label: 'Practice',
    match: ['/quizzes', '/doubts', '/leaderboard'],
    items: [
      { to: '/quizzes', label: 'Quizzes', desc: 'Timed tests with instant results', icon: ListChecks },
      { to: '/doubts', label: 'Doubt forum', desc: 'Ask questions and help classmates', icon: MessageCircleQuestionMark },
      { to: '/leaderboard', label: 'Leaderboard', desc: 'Earn points and climb the ranks', icon: Trophy },
    ],
  },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export const isNavActive = (item, pathname) =>
  item.match ? item.match.some((p) => pathname === p || pathname.startsWith(`${p}/`)) : pathname === item.to
