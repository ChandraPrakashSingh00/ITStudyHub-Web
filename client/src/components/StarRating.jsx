import { useState } from 'react'
import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { ratingText } from '../utils/format'

// Read-only stars, e.g. <Stars value={4.3} />. Partly filled stars are drawn with a clip.
export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)))
        return (
          <span key={n} className="star-slot" style={{ width: size, height: size }}>
            <Star size={size} className="star-empty" />
            {fill > 0 && (
              <span className="star-fill" style={{ width: `${fill * 100}%` }}>
                <Star size={size} />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

// Average + count, and 5 buttons to rate when logged in
export default function StarRating({ resource }) {
  const { user } = useAuth()
  const toast = useToast()
  const [state, setState] = useState({
    avg: resource.ratingAvg ?? 0,
    count: resource.ratingCount ?? 0,
    mine: resource.myRating ?? null,
  })
  const [hover, setHover] = useState(0)
  const [busy, setBusy] = useState(false)

  async function rate(value) {
    if (busy) return
    setBusy(true)
    try {
      const res =
        value === state.mine
          ? await api.del(`/resources/${resource._id}/rating`)
          : await api.post(`/resources/${resource._id}/rating`, { value })
      setState({ avg: res.ratingAvg, count: res.ratingCount, mine: res.myRating ?? null })
      toast.success(value === state.mine ? 'Rating removed' : `You rated it ${value} out of 5`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const shown = hover || state.mine || 0

  return (
    <span className="rating" title={ratingText(state.avg, state.count)}>
      {user ? (
        <span className="rate-buttons" role="group" aria-label="Rate this resource" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`rate-btn ${n <= shown ? 'on' : ''} ${!shown && n <= Math.round(state.avg) ? 'avg' : ''}`}
              onMouseEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              onClick={() => rate(n)}
              disabled={busy}
              aria-label={n === state.mine ? `Remove your ${n} star rating` : `Rate ${n} out of 5`}
              aria-pressed={n === state.mine}
            >
              <Star size={14} />
            </button>
          ))}
        </span>
      ) : (
        <Link to="/login" className="rate-login" aria-label="Log in to rate">
          <Stars value={state.avg} />
        </Link>
      )}
      <span className="rating-num">
        {state.count ? (
          <>
            <b>{state.avg.toFixed(1)}</b> ({state.count})
          </>
        ) : (
          'No ratings'
        )}
      </span>
    </span>
  )
}
