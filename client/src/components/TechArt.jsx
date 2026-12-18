import { useId } from 'react'
import { Coffee, Cpu, Network, Binary, BrainCircuit, Cloud, Layers, ShieldCheck, Smartphone, CodeXml } from 'lucide-react'
import { TONE_COLORS } from '../utils/techStyle'

function LetterTile({ text, bg, color, size = 22 }) {
  return (
    <svg viewBox="0 0 64 64">
      <rect x="2" y="2" width="60" height="60" rx="12" fill={bg} />
      <text x="58" y="56" textAnchor="end" fontFamily="Poppins, sans-serif" fontWeight="800" fontSize={size} fill={color}>
        {text}
      </text>
    </svg>
  )
}

function AtomArt() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="#0ea5e9" strokeWidth="3.4">
      <ellipse cx="32" cy="32" rx="28" ry="10.5" />
      <ellipse cx="32" cy="32" rx="28" ry="10.5" transform="rotate(60 32 32)" />
      <ellipse cx="32" cy="32" rx="28" ry="10.5" transform="rotate(120 32 32)" />
      <circle cx="32" cy="32" r="5.5" fill="#0ea5e9" stroke="none" />
    </svg>
  )
}

function DatabaseArt() {
  const id = useId()
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#1d4ed8" />
          <stop offset="0.5" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1e40af" />
        </linearGradient>
      </defs>
      <path d="M8 12v40c0 5.5 10.7 10 24 10s24-4.5 24-10V12Z" fill={`url(#${id})`} />
      <path d="M8 25c0 5.5 10.7 10 24 10s24-4.5 24-10M8 38.5c0 5.5 10.7 10 24 10s24-4.5 24-10" fill="none" stroke="#bfdbfe" strokeWidth="2.4" />
      <ellipse cx="32" cy="12" rx="24" ry="9" fill="#3b82f6" />
      <ellipse cx="32" cy="12" rx="17" ry="5" fill="#60a5fa" opacity="0.6" />
    </svg>
  )
}

function PythonArt() {
  return (
    <svg viewBox="0 0 64 64">
      <path d="M31 4c-12 0-14 5-14 10v6h15v3H11C5 23 2 28 2 36s3 13 9 13h6v-8c0-6 4-10 10-10h13c5 0 9-4 9-9V14c0-6-6-10-18-10Z" fill="#3776ab" />
      <path d="M33 60c12 0 14-5 14-10v-6H32v-3h21c6 0 9-5 9-13s-3-13-9-13h-6v8c0 6-4 10-10 10H24c-5 0-9 4-9 9v8c0 6 6 10 18 10Z" fill="#ffd43b" />
      <circle cx="24" cy="11" r="2.6" fill="#fff" />
      <circle cx="40" cy="53" r="2.6" fill="#fff" />
    </svg>
  )
}

function IconArt({ icon: Icon, color }) {
  return <Icon size={60} strokeWidth={1.7} color={color} fill={color} fillOpacity={0.12} />
}

const ICONS = {
  stack: [Layers, '#16a34a'],
  java: [Coffee, '#ea580c'],
  web: [CodeXml, '#ea580c'],
  os: [Cpu, '#7c3aed'],
  network: [Network, '#0d9488'],
  dsa: [Binary, '#1d4ed8'],
  ai: [BrainCircuit, '#db2777'],
  cloud: [Cloud, '#0284c7'],
  security: [ShieldCheck, '#475569'],
  mobile: [Smartphone, '#16a34a'],
}

// Picture on the right of a resource card; `art` comes from techStyle()
export default function TechArt({ art, category }) {
  if (art === 'js') return <LetterTile text="JS" bg="#f7df1e" color="#1f2937" size={26} />
  if (art === 'cpp') return <LetterTile text="C++" bg="#dbeafe" color="#1d4ed8" size={22} />
  if (art === 'c') return <LetterTile text="C" bg="#dbeafe" color="#1d4ed8" size={30} />
  if (art === 'react') return <AtomArt />
  if (art === 'python') return <PythonArt />
  if (art === 'database') return <DatabaseArt />
  if (ICONS[art]) return <IconArt icon={ICONS[art][0]} color={ICONS[art][1]} />
  return <IconArt icon={category.icon} color={TONE_COLORS[category.tone] ?? TONE_COLORS.slate} />
}
