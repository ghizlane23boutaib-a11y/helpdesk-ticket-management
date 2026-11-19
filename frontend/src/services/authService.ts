import api, { API_URL } from '@/services/api'
import type { User } from '@/types/user'

// "/api" -> "" and "http://host/api" -> "http://host": Sanctum's route is outside /api.
const BACKEND_URL = API_URL.replace(/\/api\/?$/, '')

/** Asks Laravel for a CSRF cookie. Must be called before logging in. */
async function getCsrfCookie(): Promise<void> {
  await api.get(`${BACKEND_URL}/sanctum/csrf-cookie`, { baseURL: '' })
}

export async function login(email: string, password: string, remember: boolean): Promise<User> {
  await getCsrfCookie()
  const response = await api.post<{ data: User }>('/login', { email, password, remember })
  return response.data.data
}

export async function logout(): Promise<void> {
  await api.post('/logout')
}

/** The logged-in user, or an error (401) when nobody is logged in. */
export async function getCurrentUser(): Promise<User> {
  const response = await api.get<{ data: User }>('/user')
  return response.data.data
}
