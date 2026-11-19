import { useEffect, useState, type ReactNode } from 'react'
import axios from 'axios'
import ErrorState from '@/components/ErrorState'
import { AuthContext } from '@/lib/authContext'
import { getErrorMessage } from '@/lib/errors'
import api from '@/services/api'
import * as authService from '@/services/authService'
import type { User } from '@/types/user'

/**
 * Keeps track of the logged-in user for the whole app.
 *
 * The session itself lives in Laravel's HttpOnly cookie. On page load we ask the API
 * who is logged in, so a refresh keeps the user logged in without storing anything
 * in localStorage.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  // Restore the login after a page refresh.
  useEffect(() => {
    authService
      .getCurrentUser()
      .then(setUser)
      .catch((error) => {
        setUser(null)
        // 401 simply means "not logged in". Anything else (server down, 500...) is a real error,
        // so we show it instead of pretending the user is logged out.
        if (!(axios.isAxiosError(error) && error.response?.status === 401)) {
          setConnectionError(getErrorMessage(error))
        }
      })
      .finally(() => setLoading(false))
  }, [])

  // If any request says "not logged in" (401) or "session expired" (419),
  // forget the user: the protected routes then redirect to the login page.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (axios.isAxiosError(error) && [401, 419].includes(error.response?.status ?? 0)) {
          setUser(null)
        }
        return Promise.reject(error)
      },
    )
    return () => api.interceptors.response.eject(interceptor)
  }, [])

  async function login(email: string, password: string, remember: boolean) {
    const loggedInUser = await authService.login(email, password, remember)
    setUser(loggedInUser)
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      setUser(null) // log out locally even if the request failed
    }
  }

  if (connectionError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <ErrorState message={connectionError} onRetry={() => window.location.reload()} />
        </div>
      </div>
    )
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}
