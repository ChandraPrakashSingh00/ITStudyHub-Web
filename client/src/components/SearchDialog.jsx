import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Search, ArrowRight } from 'lucide-react'
import Modal from './Modal'

const SUGGESTIONS = ['DBMS', 'Java', 'React', 'SQL joins', 'Operating system', 'Interview']

export default function SearchDialog({ onClose }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  function go(text) {
    const term = text.trim()
    if (term.length < 2) return
    onClose()
    navigate(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <Modal title="Search ITStudyHub" onClose={onClose}>
      <form
        className="search-dialog"
        onSubmit={(e) => {
          e.preventDefault()
          go(q)
        }}
      >
        <div className="hero-search">
          <Search size={20} className="muted" />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notes, tutorials, quizzes, questions…"
            aria-label="Search"
            maxLength={100}
          />
          <button type="submit" className="btn btn-primary" disabled={q.trim().length < 2}>
            Search <ArrowRight size={16} />
          </button>
        </div>
        <div className="row mt-3" style={{ gap: 8 }}>
          <span className="xs muted">Popular:</span>
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => go(s)}>
              {s}
            </button>
          ))}
        </div>
      </form>
    </Modal>
  )
}
