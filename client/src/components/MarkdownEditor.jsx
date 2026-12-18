import { useState } from 'react'
import { Eye, Pencil } from 'lucide-react'
import Markdown from './Markdown'

// Textarea with a Write / Preview switch. Supports Markdown and ```code blocks```.
export default function MarkdownEditor({ id, label, value, onChange, rows = 6, maxLength, placeholder, required, autoFocus }) {
  const [preview, setPreview] = useState(false)

  return (
    <div className="field">
      <div className="md-editor-head">
        <label className="label" htmlFor={id}>
          {label}
        </label>
        <div className="segmented" role="tablist" aria-label="Editor mode">
          <button type="button" role="tab" aria-selected={!preview} className={!preview ? 'active' : ''} onClick={() => setPreview(false)}>
            <Pencil size={13} /> Write
          </button>
          <button type="button" role="tab" aria-selected={preview} className={preview ? 'active' : ''} onClick={() => setPreview(true)}>
            <Eye size={13} /> Preview
          </button>
        </div>
      </div>
      {preview ? (
        <div className="md-preview">
          {value.trim() ? <Markdown>{value}</Markdown> : <span className="muted small">Nothing to preview yet.</span>}
        </div>
      ) : (
        <textarea
          id={id}
          className="textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          required={required}
          autoFocus={autoFocus}
        />
      )}
      <span className="hint">
        Markdown supported: **bold**, `code`, lists, and code blocks with ``` (e.g. ```java).
        {maxLength && value.length > maxLength * 0.8 && ` ${value.length}/${maxLength}`}
      </span>
    </div>
  )
}
