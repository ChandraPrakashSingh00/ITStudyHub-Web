import { Link } from 'react-router'

// Open book with </> on it and two orange dots
export function LogoMark({ size = 40 }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M5 13.5c6.4-2 12.8-1.4 19 2v24c-6.2-3.4-12.6-4-19-2v-24Z" fill="var(--logo-book)" />
      <path d="M43 13.5c-6.4-2-12.8-1.4-19 2v24c6.2-3.4 12.6-4 19-2v-24Z" fill="var(--logo-book)" opacity="0.82" />
      <path d="M24 15.5v24" stroke="var(--surface)" strokeWidth="1.4" />
      <path
        d="m14.5 23.5-3.6 3.4 3.6 3.4M33.5 23.5l3.6 3.4-3.6 3.4M26.2 21.5l-4.4 11"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="35" cy="6.5" r="3.2" fill="var(--orange)" />
      <circle cx="42" cy="11" r="2" fill="var(--orange)" />
    </svg>
  )
}

export default function Logo({ onClick, size }) {
  return (
    <Link to="/" className="brand" onClick={onClick} aria-label="ITStudyHub home">
      <LogoMark size={size} />
      <span className="brand-word">
        ITStudy<span className="brand-hub">Hub</span>
      </span>
    </Link>
  )
}
