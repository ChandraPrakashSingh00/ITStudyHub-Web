import {
  FileText,
  ScrollText,
  CirclePlay,
  CodeXml,
  Globe,
  Monitor,
  Cloud,
  BookOpen,
  Binary,
  Braces,
  Database,
  Network,
  Handshake,
} from 'lucide-react'

export const COURSES = ['BCA', 'MCA', 'B.Tech CSE', 'B.Tech IT', 'B.Sc IT', 'B.Sc CS', 'M.Tech', 'Diploma (CS/IT)', 'Other']

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8]

export const RESOURCE_TYPES = [
  { value: 'notes', label: 'Notes', plural: 'Notes', icon: FileText, tint: 'tint-primary', badge: 'badge-primary' },
  { value: 'paper', label: 'Previous paper', plural: 'Previous Papers', icon: ScrollText, tint: 'tint-warning', badge: 'badge-warning' },
  { value: 'tutorial', label: 'Tutorial', plural: 'Tutorials', icon: CirclePlay, tint: 'tint-success', badge: 'badge-success' },
]

export const resourceType = (value) => RESOURCE_TYPES.find((t) => t.value === value) ?? RESOURCE_TYPES[0]

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', badge: 'badge-success' },
  { value: 'medium', label: 'Medium', badge: 'badge-warning' },
  { value: 'hard', label: 'Hard', badge: 'badge-danger' },
]

export const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'admin', label: 'Admin' },
]

export const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? 'Student'

export const NEGATIVE_MARKING = [
  { value: 0, label: 'No negative marking' },
  { value: 0.25, label: '-0.25 per wrong answer' },
  { value: 0.33, label: '-0.33 per wrong answer' },
  { value: 0.5, label: '-0.5 per wrong answer' },
  { value: 1, label: '-1 per wrong answer' },
]

export const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'abusive', label: 'Rude or abusive' },
  { value: 'wrong', label: 'Wrong or misleading information' },
  { value: 'other', label: 'Something else' },
]

export const RESOURCE_SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popular', label: 'Most viewed' },
  { value: 'rating', label: 'Top rated' },
  { value: 'title', label: 'Title (A-Z)' },
  { value: 'oldest', label: 'Oldest first' },
]

// Subject groups (Subject.category on the server). tone = colour class for the icon tile.
export const SUBJECT_CATEGORIES = [
  { value: 'programming', label: 'Programming Languages', short: 'Programming', hint: 'C, C++, Java, Python', icon: CodeXml, tone: 'orange' },
  { value: 'web', label: 'Web Development', short: 'Web Development', hint: 'React, Node.js, MERN', icon: Globe, tone: 'blue' },
  { value: 'cs', label: 'Computer Science', short: 'Computer Science', hint: 'DBMS, OS, Networks', icon: Monitor, tone: 'violet' },
  { value: 'advanced', label: 'Advanced Technologies', short: 'Advanced Tech', hint: 'AI, ML, Cloud', icon: Cloud, tone: 'amber' },
  { value: 'other', label: 'Other subjects', short: 'Other', hint: 'Everything else', icon: BookOpen, tone: 'slate' },
]

export const subjectCategory = (value) =>
  SUBJECT_CATEGORIES.find((c) => c.value === value) ?? SUBJECT_CATEGORIES[SUBJECT_CATEGORIES.length - 1]

export const INTERVIEW_TOPICS = [
  { value: 'dsa', label: 'Data Structures & Algorithms', short: 'DSA', icon: Binary, tone: 'blue' },
  { value: 'programming', label: 'Programming & OOP', short: 'Programming', icon: Braces, tone: 'orange' },
  { value: 'web', label: 'Web Development', short: 'Web', icon: Globe, tone: 'violet' },
  { value: 'database', label: 'Databases & SQL', short: 'DBMS & SQL', icon: Database, tone: 'green' },
  { value: 'os-networks', label: 'OS & Networks', short: 'OS & Networks', icon: Network, tone: 'amber' },
  { value: 'hr', label: 'HR & Behavioural', short: 'HR', icon: Handshake, tone: 'pink' },
]

export const interviewTopic = (value) => INTERVIEW_TOPICS.find((t) => t.value === value) ?? INTERVIEW_TOPICS[0]
