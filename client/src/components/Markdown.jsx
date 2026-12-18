import { lazy, Suspense } from 'react'

// The renderer (react-markdown + syntax highlighting) is a separate download, loaded the first
// time a page shows Markdown. Until then the raw text is shown, so nothing jumps or goes blank.
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

export default function Markdown({ children, className = '' }) {
  return (
    <Suspense fallback={<div className={`markdown post-body ${className}`}>{children}</div>}>
      <MarkdownRenderer className={className}>{children}</MarkdownRenderer>
    </Suspense>
  )
}
