import { Check } from 'lucide-react'
import heroStudent from '../assets/hero-student-clean.webp'

const CHECKLIST = ['Notes', 'Tutorials', 'Quizzes', 'Interview Prep']

// Blue and orange waves in the bottom-right corner of the hero (rendered by the hero section)
export function HeroWaves() {
  return (
    <svg className="hero-waves" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="wave-orange" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="0.6" stopColor="#f97316" />
          <stop offset="1" stopColor="#ffb27a" />
        </linearGradient>
        <linearGradient id="wave-navy" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#1e40af" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path d="M0 320c260-6 520-70 700-160C820 100 920 58 1000 34v64c-92 26-190 72-296 128-170 90-380 94-520 94Z" fill="url(#wave-orange)" />
      <path d="M330 320c210-10 400-80 540-160 50-28 94-46 130-56v216Z" fill="url(#wave-navy)" />
      <path d="M520 320c160-24 300-90 420-150 22-11 42-20 60-26" fill="none" stroke="#fff" strokeWidth="3" opacity="0.35" />
      <path d="M170 300c240-20 440-90 600-176 80-42 160-74 230-92" fill="none" stroke="#fff" strokeWidth="2" opacity="0.5" />
    </svg>
  )
}

export default function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <span className="hero-dots" />
      <span className="hero-circle" />
      <span className="hero-spark" />
      <span className="hero-bookmark" />

      <div className="laptop">
        <div className="laptop-screen">
          <span className="laptop-code">
            &lt;<b>/</b>&gt;
          </span>
          <ul className="laptop-list">
            {CHECKLIST.map((item) => (
              <li key={item}>
                <span className="tick">
                  <Check size={14} strokeWidth={3.5} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="laptop-base" />
      </div>

      <img className="hero-photo" src={heroStudent} width="500" height="462" alt="" fetchPriority="high" />

      <div className="hero-hand">
        <p>
          Dream Big...
          <br />
          Code Bigger...
        </p>
        <svg viewBox="0 0 200 20" preserveAspectRatio="none">
          <path d="M6 14C60 6 130 3 194 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}
