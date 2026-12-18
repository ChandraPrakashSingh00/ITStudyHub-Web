// plural(1, 'quiz', 'quizzes') -> "1 quiz", plural(3, 'note') -> "3 notes"
export function plural(count, word, pluralWord = `${word}s`) {
  const n = count ?? 0
  return `${n} ${n === 1 ? word : pluralWord}`
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function timeAgo(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [name, size] of units) {
    const n = Math.floor(seconds / size)
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export function formatSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// 95 -> "1:35"
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// 95 -> "1m 35s"
export function formatDuration(totalSeconds) {
  if (totalSeconds == null) return ''
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return m ? `${m}m ${s}s` : `${s}s`
}

export function hostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (parts[0]?.[0] ?? '?').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase()
}

const GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #1e40af)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #ec4899, #db2777)',
  'linear-gradient(135deg, #0ea5e9, #0284c7)',
  'linear-gradient(135deg, #f97316, #c2410c)',
  'linear-gradient(135deg, #f43f5e, #e11d48)',
  'linear-gradient(135deg, #14b8a6, #0d9488)',
]

// Same text always gets the same colour
export function colorFor(text = '') {
  let hash = 0
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return GRADIENTS[hash % GRADIENTS.length]
}

// "Database Management Systems" -> "DMS" when no code is set
export function subjectAbbr(subject) {
  if (subject.code) return subject.code.slice(0, 4)
  return subject.name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !['and', 'of', 'with', 'the'].includes(w.toLowerCase()))
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 3)
}

// Markdown -> short plain text for previews ("**SQL** `JOIN`" -> "SQL JOIN")
export function plainText(markdown = '') {
  return markdown
    .replace(/```[\s\S]*?```/g, ' [code] ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/(\*\*|__|\*|_|~~)(.*?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim()
}

const numberFormat = new Intl.NumberFormat('en-IN')
export const formatNumber = (n) => numberFormat.format(n ?? 0)

// "2026-12-15" -> "15 Dec"
export function shortDate(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// 1234 -> "1.2K", 50000 -> "50K"
const compactFormat = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
export const compactNumber = (n) => compactFormat.format(n ?? 0)

// Tooltip text for a star rating
export function ratingText(avg, count) {
  return count ? `${avg.toFixed(1)} out of 5 from ${count} ${count === 1 ? 'rating' : 'ratings'}` : 'No ratings yet'
}
