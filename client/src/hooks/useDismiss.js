import { useEffect, useEffectEvent, useRef } from 'react'

// For dropdowns: calls onClose on a click outside the returned ref, or on Escape
export function useDismiss(open, onClose) {
  const ref = useRef(null)
  const close = useEffectEvent(onClose)

  useEffect(() => {
    if (!open) return
    const onPointer = (e) => {
      if (ref.current && !ref.current.contains(e.target)) close()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return ref
}
