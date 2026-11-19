import { createContext } from 'react'
import type { User } from '@/types/user'

export interface AuthContextValue {
  user: User | null // null when nobody is logged in
  loading: boolean // true while checking the session on page load
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
}

// Provided by <AuthProvider> and read with the useAuth() hook.
export const AuthContext = createContext<AuthContextValue | null>(null)
