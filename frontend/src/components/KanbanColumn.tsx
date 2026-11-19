import KanbanCard from '@/components/KanbanCard'
import { STATUS_LABELS } from '@/lib/ticketOptions'
import { cn } from '@/lib/utils'
import type { Ticket, TicketStatus } from '@/types/ticket'

// Same colors as the status badges and the dashboard chart.
const columnColors: Record<TicketStatus, string> = {
  open: 'bg-blue-500',
  in_progress: 'bg-amber-500',
  resolved: 'bg-emerald-500',
}

interface KanbanColumnProps {
  status: TicketStatus
  tickets: Ticket[]
  total: number // total tickets with this status (may be more than the ones loaded)
  updatingId: number | null
  onStatusChange: (ticket: Ticket, status: TicketStatus) => void
}

export default function KanbanColumn({ status, tickets, total, updatingId, onStatusChange }: KanbanColumnProps) {
  return (
    <section className="flex flex-col rounded-xl border bg-slate-100/80" aria-label={`${STATUS_LABELS[status]} tickets`}>
      <header className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <span className={cn('size-2.5 rounded-full', columnColors[status])} />
          {STATUS_LABELS[status]}
        </h2>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-muted-foreground shadow-sm">
          {total}
        </span>
      </header>

      <div className="space-y-3 p-3">
        {tickets.length === 0 && (
          <p className="rounded-lg border border-dashed bg-white/60 px-4 py-8 text-center text-sm text-muted-foreground">
            No tickets in this column.
          </p>
        )}

        {tickets.map((ticket) => (
          <KanbanCard
            key={ticket.id}
            ticket={ticket}
            updating={updatingId === ticket.id}
            onStatusChange={onStatusChange}
          />
        ))}

        {total > tickets.length && (
          <p className="px-1 text-center text-xs text-muted-foreground">
            Showing the {tickets.length} most recent of {total} tickets.
          </p>
        )}
      </div>
    </section>
  )
}
