import { useEffect, useEffectEvent } from 'react'
import { X } from 'lucide-react'

// <Modal title="Add subject" onClose={...}> ...content... </Modal>
export default function Modal({ title, onClose, wide, xl, children }) {
  const handleKey = useEffectEvent((e) => {
    if (e.key === 'Escape') onClose()
  })

  useEffect(() => {
    const listener = (e) => handleKey(e)
    document.addEventListener('keydown', listener)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', listener)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={`modal ${wide ? 'wide' : ''} ${xl ? 'xl' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
