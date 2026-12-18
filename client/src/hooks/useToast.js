import { useContext } from 'react'
import { ToastContext } from '../context/toastContext'

// toast.success('Saved'), toast.error('Something went wrong')
export function useToast() {
  return useContext(ToastContext)
}
