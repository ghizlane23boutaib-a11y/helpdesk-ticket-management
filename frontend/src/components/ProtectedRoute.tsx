import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { isManager } from '@/lib/permissions'

interface ProtectedRouteProps {
  managerOnly?: boolean
}

/**
 * Wraps routes that need a logged-in user.
 * - Guests are sent to /login (and come back to the same page after logging in).
 * - Developers are sent to the dashboard when a page is reserved for managers.
 */
export default function ProtectedRoute({ managerOnly = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground" role="status">
        <Loader2 className="size-6 animate-spin" />
        <span className="sr-only">Checking your session...</span>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  if (managerOnly && !isManager(user)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
