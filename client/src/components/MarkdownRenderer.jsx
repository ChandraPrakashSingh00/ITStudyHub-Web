import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

const REMARK = [remarkGfm]
const REHYPE = [[rehypeHighlight, { detect: true }]]
// Raw HTML is never rendered (react-markdown escapes it). Images are dropped so posts cannot load outside pictures.
const DISALLOWED = ['img']

const COMPONENTS = {
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noreferrer noopener" />, // eslint-disable-line no-unused-vars
}

// Renders Markdown (GitHub style: lists, tables, code blocks with highlighting)
export default function MarkdownRenderer({ children, className = '' }) {
  return (
    <div className={`markdown ${className}`}>
      <ReactMarkdown remarkPlugins={REMARK} rehypePlugins={REHYPE} disallowedElements={DISALLOWED} unwrapDisallowed components={COMPONENTS}>
        {children || ''}
      </ReactMarkdown>
    </div>
  )
}
