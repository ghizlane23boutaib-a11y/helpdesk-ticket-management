import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import PriorityBadge from '@/components/PriorityBadge'
import StatusBadge from '@/components/StatusBadge'
import UserAvatar from '@/components/UserAvatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/hooks/useAuth'
import { formatDate, formatTicketId } from '@/lib/format'
import { canManageTickets } from '@/lib/permissions'
import { CATEGORY_LABELS } from '@/lib/ticketOptions'
import type { Ticket } from '@/types/ticket'

interface TicketTableProps {
  tickets: Ticket[]
  onDelete?: (ticket: Ticket) => void // when omitted, the actions column is hidden
}

export default function TicketTable({ tickets, onDelete }: TicketTableProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const canManage = canManageTickets(user)

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          <TableHead className="pl-4">Ticket ID</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Requester</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Assignee</TableHead>
          <TableHead>Created</TableHead>
          {onDelete && <TableHead className="pr-4 text-right">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {tickets.map((ticket) => (
          <TableRow key={ticket.id}>
            <TableCell className="pl-4 font-mono text-xs text-muted-foreground">{formatTicketId(ticket.id)}</TableCell>
            <TableCell className="max-w-xs">
              <Link to={`/tickets/${ticket.id}`} className="block truncate font-medium hover:text-primary">
                {ticket.title}
              </Link>
            </TableCell>
            <TableCell>{ticket.requester_name}</TableCell>
            <TableCell className="text-muted-foreground">{CATEGORY_LABELS[ticket.category]}</TableCell>
            <TableCell>
              <PriorityBadge priority={ticket.priority} />
            </TableCell>
            <TableCell>
              <StatusBadge status={ticket.status} />
            </TableCell>
            <TableCell>
              {ticket.assignee ? (
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <UserAvatar name={ticket.assignee.name} className="size-6 text-[10px]" />
                  {ticket.assignee.name}
                </span>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </TableCell>
            <TableCell className="text-muted-foreground">{formatDate(ticket.created_at)}</TableCell>
            {onDelete && (
              <TableCell className="pr-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${formatTicketId(ticket.id)}`}>
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => navigate(`/tickets/${ticket.id}`)}>
                      <Eye /> View details
                    </DropdownMenuItem>
                    {/* Editing and deleting are reserved for managers (also enforced by the API) */}
                    {canManage && (
                      <>
                        <DropdownMenuItem onSelect={() => navigate(`/tickets/${ticket.id}/edit`)}>
                          <Pencil /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(ticket)}>
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
