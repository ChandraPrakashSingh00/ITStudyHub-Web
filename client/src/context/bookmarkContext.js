import { createContext } from 'react'

// { enabled, saved: Set<resourceId>, toggle(resourceId) }
export const BookmarkContext = createContext({ enabled: false, saved: new Set(), toggle: () => {} })
