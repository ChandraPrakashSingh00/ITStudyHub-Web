import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

// Loads GET /api<path> and reloads whenever path changes. Pass null to skip.
//   const { data, loading, error, reload, setData } = useApi('/subjects')
export function useApi(path) {
  const [result, setResult] = useState({ path: null, version: -1, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return
    let active = true
    api.get(path).then(
      (data) => {
        if (active) setResult({ path, version, data, error: null })
      },
      (error) => {
        if (active) setResult({ path, version, data: null, error })
      }
    )
    return () => {
      active = false
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  // Update the loaded data locally (e.g. after a successful mutation)
  const setData = useCallback((updater) => {
    setResult((r) => ({ ...r, data: typeof updater === 'function' ? updater(r.data) : updater }))
  }, [])

  const isCurrent = result.path === path
  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading: Boolean(path) && !isCurrent,
    refreshing: isCurrent && result.version !== version,
    reload,
    setData,
  }
}
