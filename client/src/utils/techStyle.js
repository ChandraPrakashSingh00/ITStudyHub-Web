// Keyword -> artwork key and tag colour for resource cards, checked in order
const RULES = [
  { test: /\b(javascript|js|es6)\b/, tag: '#2563eb', art: 'js' },
  { test: /\breact/, tag: '#0284c7', art: 'react' },
  { test: /\b(mern|mean|full ?stack|node|express)\b/, tag: '#7c3aed', art: 'stack' },
  { test: /\b(python|py)\b/, tag: '#16a34a', art: 'python' },
  { test: /\b(dbms|database|sql|mysql|mongo\w*|rdbms|normali[sz]ation)\b/, tag: '#d97706', art: 'database' },
  { test: /\bjava\b/, tag: '#dc2626', art: 'java' },
  { test: /(c\+\+|cpp)/, tag: '#1d4ed8', art: 'cpp' },
  { test: /\b(c programming|c language)\b|^c$/, tag: '#1d4ed8', art: 'c' },
  { test: /\b(html|css|web)\b/, tag: '#ea580c', art: 'web' },
  { test: /\b(os|operating systems?|cpu|scheduling)\b/, tag: '#7c3aed', art: 'os' },
  { test: /\b(cn|networks?|networking|osi|tcp|ip)\b/, tag: '#0d9488', art: 'network' },
  { test: /\b(dsa|data structures?|algorithms?|big o)\b/, tag: '#1d4ed8', art: 'dsa' },
  { test: /\b(ai|ml|machine learning|artificial|deep learning)\b/, tag: '#db2777', art: 'ai' },
  { test: /\b(cloud|aws|azure|devops)\b/, tag: '#0284c7', art: 'cloud' },
  { test: /\b(security|cyber|cryptography)\b/, tag: '#475569', art: 'security' },
  { test: /\b(android|mobile|flutter|kotlin)\b/, tag: '#16a34a', art: 'mobile' },
]

// Category tone -> colour, used when no keyword matches
export const TONE_COLORS = {
  orange: '#ea580c',
  blue: '#2563eb',
  violet: '#7c3aed',
  amber: '#d97706',
  green: '#16a34a',
  pink: '#db2777',
  slate: '#475569',
}

// { tag: colour for the subject pill, art: key for <TechArt> or null for the category icon }
export function techStyle({ subject, title, category }) {
  const text = [subject?.code, subject?.name, title].filter(Boolean).join(' ').toLowerCase()
  const rule = RULES.find((r) => r.test.test(text))
  if (rule) return { tag: rule.tag, art: rule.art }
  return { tag: TONE_COLORS[category.tone] ?? TONE_COLORS.slate, art: null }
}
