import { useEffect, useState } from 'react'
import { getErrorMessage } from '@/lib/errors'
import { getTicket } from '@/services/ticketService'
import type { Ticket } from '@/types/ticket'

/**
 * Loads one ticket by id. Used by the details and edit pages.
 * Returns setTicket so a page can update the ticket after saving changes.
 */
export function useTicket(id: number) {
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await getTicket(id)
        if (!ignore) setTicket(data)
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err))
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  return { ticket, setTicket, loading, error, reload: () => setReloadKey((key) => key + 1) }
}
