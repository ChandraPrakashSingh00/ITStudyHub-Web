import { useState } from 'react'

const KEY = 'itstudyhub_theme'

// Light / dark theme. The first value is set by the script in index.html before React loads.
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // private mode: the theme just will not be remembered
    }
    setTheme(next)
  }

  return { theme, toggle }
}
