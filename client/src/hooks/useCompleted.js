import { useMemo } from 'react'
import { api, qs } from '../api/client'
import { useApi } from './useApi'
import { useAuth } from './useAuth'
import { useToast } from './useToast'

// Which resources the logged-in student has completed, with a toggle.
// Pass a subject id to load only that subject.
export function useCompleted(subjectId) {
  const { user } = useAuth()
  const toast = useToast()
  const path = user ? `/progress/completed${qs({ subject: subjectId, u: user._id })}` : null
  const { data, setData } = useApi(path)
  const completed = useMemo(() => new Set(data ?? []), [data])

  async function toggle(resourceId) {
    const wasDone = completed.has(resourceId)
    const apply = (done) =>
      setData((ids) => {
        const list = (ids ?? []).filter((id) => id !== resourceId)
        return done ? [...list, resourceId] : list
      })

    apply(!wasDone) // optimistic
    try {
      if (wasDone) await api.del(`/progress/resources/${resourceId}`)
      else await api.post(`/progress/resources/${resourceId}`)
    } catch (err) {
      apply(wasDone)
      toast.error(err.message)
    }
  }

  return { enabled: Boolean(user), completed, toggle }
}
