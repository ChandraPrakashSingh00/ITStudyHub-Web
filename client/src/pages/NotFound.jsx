import { Link } from 'react-router'
import { Compass } from 'lucide-react'
import { useTitle } from '../hooks/useTitle'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      action={
        <Link to="/" className="btn btn-primary">
          Go home
        </Link>
      }
    >
      The page you are looking for does not exist or was moved.
    </EmptyState>
  )
}
