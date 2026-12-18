import { useContext } from 'react'
import { BookmarkContext } from '../context/bookmarkContext'

// { enabled, saved: Set<resourceId>, toggle(resourceId) }
export function useBookmarks() {
  return useContext(BookmarkContext)
}
