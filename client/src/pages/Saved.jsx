import { Link } from 'react-router'
import { Bookmark } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useBookmarks } from '../hooks/useBookmarks'
import { useCompleted } from '../hooks/useCompleted'
import { useTitle } from '../hooks/useTitle'
import ResourceItem from '../components/ResourceItem'
import { Loader, ErrorMessage, EmptyState } from '../components/ui'
import { plural } from '../utils/format'

export default function Saved() {
  useTitle('Saved resources')
  const { user } = useAuth()
  const { saved } = useBookmarks()
  const { data, loading, error, reload } = useApi(`/bookmarks?u=${user._id}`)
  const { completed, toggle } = useCompleted()

  // Un-saving from this page removes the row right away
  const items = (data ?? []).filter((r) => saved.has(r._id))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved resources</h1>
          <p className="page-subtitle">Notes, papers and tutorials you bookmarked to read later.</p>
        </div>
        {items.length > 0 && <span className="muted small">{plural(items.length, 'resource')}</span>}
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            action={
              <Link to="/library" className="btn btn-primary">
                Browse the library
              </Link>
            }
          >
            Tap the bookmark icon on any resource to keep it here.
          </EmptyState>
        </div>
      ) : (
        <div className="card">
          {items.map((r) => (
            <ResourceItem
              key={r._id}
              resource={r}
              showSubject
              completed={completed.has(r._id)}
              onToggle={toggle}
            />
          ))}
        </div>
      )}
    </>
  )
}
