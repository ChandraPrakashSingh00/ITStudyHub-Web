import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { Loader } from './ui'

// Only for logged-in users. staff = teachers and admins, admin = admins only.
export function RequireAuth({ staff = false, admin = false, children }) {
  const { user, ready, isStaff, isAdmin } = useAuth()
  const location = useLocation()

  if (!ready) return <Loader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (admin && !isAdmin) return <Navigate to={isStaff ? '/admin' : '/dashboard'} replace />
  if (staff && !isStaff) return <Navigate to="/dashboard" replace />
  return children
}

// Login / register pages: logged-in users are sent on to where they were going
export function GuestOnly({ children }) {
  const { user, ready, isStaff } = useAuth()
  const location = useLocation()

  if (!ready) return <Loader />
  if (user) {
    const fallback = isStaff ? '/admin' : '/dashboard'
    return <Navigate to={location.state?.from || fallback} replace />
  }
  return children
}
