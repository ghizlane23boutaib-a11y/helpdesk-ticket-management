import axios from 'axios'
import type { ValidationErrors } from '@/types/ticket'

/** Turns an API error into a message that can be shown to the user. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Make sure the Laravel API is running.'
    }

    if (error.response.status === 404) {
      return 'This ticket does not exist or has been deleted.'
    }

    const message = error.response.data?.message
    if (error.response.status < 500 && typeof message === 'string') {
      return message
    }
  }

  return 'Something went wrong. Please try again.'
}

/** Returns Laravel's field errors from a 422 response, or an empty object. */
export function getValidationErrors(error: unknown): ValidationErrors {
  if (axios.isAxiosError(error) && error.response?.status === 422) {
    return error.response.data?.errors ?? {}
  }

  return {}
}
