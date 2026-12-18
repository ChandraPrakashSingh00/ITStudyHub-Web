import { useCallback, useMemo } from 'react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { BookmarkContext } from './bookmarkContext'

// Keeps the ids of the logged-in user's saved resources, so every resource row can show its bookmark state
export default function BookmarkProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  // ?u= makes the path different per user, so one user's list is never shown to the next
  const { data, setData } = useApi(user ? `/bookmarks/ids?u=${user._id}` : null)
  const saved = useMemo(() => new Set(data ?? []), [data])

  const toggle = useCallback(
    async (resourceId) => {
      const wasSaved = saved.has(resourceId)
      const apply = (on) =>
        setData((ids) => {
          const list = (ids ?? []).filter((id) => id !== resourceId)
          return on ? [...list, resourceId] : list
        })

      apply(!wasSaved) // optimistic
      try {
        if (wasSaved) await api.del(`/bookmarks/${resourceId}`)
        else await api.post(`/bookmarks/${resourceId}`)
        toast.success(wasSaved ? 'Removed from saved' : 'Saved for later')
      } catch (err) {
        apply(wasSaved)
        toast.error(err.message)
      }
    },
    [saved, setData, toast]
  )

  const value = useMemo(() => ({ enabled: Boolean(user), saved, toggle }), [user, saved, toggle])
  return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>
}
