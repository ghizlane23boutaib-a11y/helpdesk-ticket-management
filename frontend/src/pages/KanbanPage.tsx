import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import ErrorState from '@/components/ErrorState'
import KanbanColumn from '@/components/KanbanColumn'
import PageHeader from '@/components/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { formatTicketId } from '@/lib/format'
import { STATUSES, STATUS_LABELS } from '@/lib/ticketOptions'
import { getTickets, updateTicket } from '@/services/ticketService'
import type { PaginatedResponse, Ticket, TicketStatus } from '@/types/ticket'

const TICKETS_PER_COLUMN = 100 // the API's maximum page size

type BoardData = Record<TicketStatus, PaginatedResponse<Ticket>>

export default function KanbanPage() {
  const [board, setBoard] = useState<BoardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0) // incremented to fetch the board again

  useEffect(() => {
    let ignore = false

    async function loadBoard() {
      setError(null)
      try {
        // One request per column, all sent at the same time.
        const [open, inProgress, resolved] = await Promise.all(
          STATUSES.map((status) => getTickets({ status, per_page: TICKETS_PER_COLUMN })),
        )
        if (!ignore) setBoard({ open, in_progress: inProgress, resolved })
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err))
      }
    }

    loadBoard()
    return () => {
      ignore = true
    }
  }, [reloadKey])

  async function handleStatusChange(ticket: Ticket, status: TicketStatus) {
    if (status === ticket.status) return

    setUpdatingId(ticket.id)
    try {
      await updateTicket(ticket.id, { status })
      toast.success(`${formatTicketId(ticket.id)} moved to ${STATUS_LABELS[status]}.`)
      setReloadKey(reloadKey + 1) // refresh the board from the API
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <>
      <PageHeader title="Kanban Board" description="Follow tickets by status and move them with the status selector." />

      {error && <ErrorState message={error} onRetry={() => setReloadKey(reloadKey + 1)} />}

      {!error && !board && (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <Skeleton key={status} className="h-96 rounded-xl bg-white" />
          ))}
        </div>
      )}

      {!error && board && (
        <div className="grid items-start gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tickets={board[status].data}
              total={board[status].meta.total}
              updatingId={updatingId}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </>
  )
}
