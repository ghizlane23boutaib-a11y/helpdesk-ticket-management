import { User } from 'lucide-react'
import { Link } from 'react-router'
import PriorityBadge from '@/components/PriorityBadge'
import UserAvatar from '@/components/UserAvatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/hooks/useAuth'
import { formatTicketId } from '@/lib/format'
import { canChangeStatus } from '@/lib/permissions'
import { STATUSES, STATUS_LABELS } from '@/lib/ticketOptions'
import { cn } from '@/lib/utils'
import type { Ticket, TicketStatus } from '@/types/ticket'

interface KanbanCardProps {
  ticket: Ticket
  updating: boolean // true while this ticket's status is being saved
  onStatusChange: (ticket: Ticket, status: TicketStatus) => void
}

export default function KanbanCard({ ticket, updating, onStatusChange }: KanbanCardProps) {
  const { user } = useAuth()
  // Managers can move any ticket; developers only the tickets assigned to them.
  const canMove = canChangeStatus(user, ticket)

  return (
    <article
      className={cn('rounded-lg border bg-white p-4 shadow-sm transition-opacity', updating && 'opacity-60')}
      data-ticket-id={ticket.id}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">{formatTicketId(ticket.id)}</span>
        <PriorityBadge priority={ticket.priority} />
      </div>

      <Link to={`/tickets/${ticket.id}`} className="mt-2 line-clamp-2 block font-medium hover:text-primary">
        {ticket.title}
      </Link>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
        <User className="size-3.5" /> {ticket.requester_name}
      </p>

      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground" data-assignee>
        {ticket.assignee ? (
          <>
            <UserAvatar name={ticket.assignee.name} className="size-5 text-[9px]" />
            <span className="font-medium text-slate-700">{ticket.assignee.name}</span>
          </>
        ) : (
          'Unassigned'
        )}
      </p>

      <Select
        value={ticket.status}
        disabled={updating || !canMove}
        onValueChange={(value) => onStatusChange(ticket, value as TicketStatus)}
      >
        <SelectTrigger
          size="sm"
          className="mt-3 w-full"
          aria-label={`Change status of ${formatTicketId(ticket.id)}`}
          title={canMove ? undefined : 'Only the assigned developer or a manager can change the status'}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_LABELS[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </article>
  )
}
