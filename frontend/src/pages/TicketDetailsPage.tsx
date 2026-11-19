import { useState, type ReactNode } from 'react'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import AssigneeSelect from '@/components/AssigneeSelect'
import DeleteTicketDialog from '@/components/DeleteTicketDialog'
import ErrorState from '@/components/ErrorState'
import PriorityBadge from '@/components/PriorityBadge'
import StatusBadge from '@/components/StatusBadge'
import TicketComments from '@/components/TicketComments'
import UserAvatar from '@/components/UserAvatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useDevelopers } from '@/hooks/useDevelopers'
import { useTicket } from '@/hooks/useTicket'
import { getErrorMessage } from '@/lib/errors'
import { formatDateTime, formatTicketId } from '@/lib/format'
import { canChangeStatus, canManageTickets } from '@/lib/permissions'
import { CATEGORY_LABELS, PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '@/lib/ticketOptions'
import { deleteTicket, updateTicket } from '@/services/ticketService'
import type { Ticket, TicketFormData, TicketPriority, TicketStatus } from '@/types/ticket'

export default function TicketDetailsPage() {
  const navigate = useNavigate()
  const id = Number(useParams().id)
  const { user } = useAuth()
  const isTicketManager = canManageTickets(user) // edit, delete, prioritize and assign
  const developers = useDevelopers(isTicketManager)
  const { ticket, setTicket, loading, error, reload } = useTicket(id)
  const [saving, setSaving] = useState(false)
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null)

  // Saves a status, priority or assignment change immediately.
  async function handleQuickUpdate(changes: Partial<Pick<TicketFormData, 'status' | 'priority' | 'assigned_to'>>) {
    setSaving(true)
    try {
      const updated = await updateTicket(id, changes)
      setTicket(updated)
      toast.success('Ticket updated.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(ticketToRemove: Ticket) {
    try {
      await deleteTicket(ticketToRemove.id)
      toast.success('Ticket deleted successfully.')
      navigate('/tickets')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const backLink = (
    <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2">
      <Link to="/tickets">
        <ArrowLeft /> Back to tickets
      </Link>
    </Button>
  )

  if (error) {
    return (
      <>
        {backLink}
        <ErrorState message={error} onRetry={reload} />
      </>
    )
  }

  if (loading || !ticket) {
    return (
      <>
        {backLink}
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-xl bg-white lg:col-span-2" />
          <Skeleton className="h-72 rounded-xl bg-white" />
        </div>
      </>
    )
  }

  return (
    <>
      {backLink}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-sm text-muted-foreground">{formatTicketId(ticket.id)}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight break-words">{ticket.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        {isTicketManager && (
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" asChild>
              <Link to={`/tickets/${ticket.id}/edit`}>
                <Pencil /> Edit
              </Link>
            </Button>
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setTicketToDelete(ticket)}>
              <Trash2 /> Delete
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {/* whitespace-pre-line keeps the line breaks typed by the user */}
              <p className="text-sm leading-relaxed break-words whitespace-pre-line text-slate-700">{ticket.description}</p>
            </CardContent>
          </Card>

          <TicketComments ticketId={ticket.id} />
        </div>

        {/* self-start: keeps its own height next to the comments.
            order-first: on mobile, show it before the description and comments. */}
        <Card className="order-first self-start lg:order-none">
          <CardHeader>
            <CardTitle>Ticket information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <InfoRow label="Assigned to">
              {isTicketManager ? (
                <AssigneeSelect
                  size="sm"
                  className="w-44"
                  value={ticket.assigned_to}
                  developers={developers}
                  currentAssignee={ticket.assignee}
                  disabled={saving}
                  onChange={(developerId) => handleQuickUpdate({ assigned_to: developerId })}
                />
              ) : (
                <AssigneeName ticket={ticket} />
              )}
            </InfoRow>
            <InfoRow label="Status">
              <Select
                value={ticket.status}
                disabled={saving || !canChangeStatus(user, ticket)}
                onValueChange={(value) => handleQuickUpdate({ status: value as TicketStatus })}
              >
                <SelectTrigger size="sm" className="w-36" aria-label="Change status">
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
            </InfoRow>
            {!canChangeStatus(user, ticket) && (
              <p className="-mt-2 text-right text-xs text-muted-foreground">
                Only the assigned developer or a manager can change the status.
              </p>
            )}
            <InfoRow label="Priority">
              {isTicketManager ? (
                <Select
                  value={ticket.priority}
                  disabled={saving}
                  onValueChange={(value) => handleQuickUpdate({ priority: value as TicketPriority })}
                >
                  <SelectTrigger size="sm" className="w-36" aria-label="Change priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((priority) => (
                      <SelectItem key={priority} value={priority}>
                        {PRIORITY_LABELS[priority]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <PriorityBadge priority={ticket.priority} />
              )}
            </InfoRow>
            <InfoRow label="Requester">{ticket.requester_name}</InfoRow>
            <InfoRow label="Category">{CATEGORY_LABELS[ticket.category]}</InfoRow>
            <InfoRow label="Created">{formatDateTime(ticket.created_at)}</InfoRow>
            <InfoRow label="Last updated">{formatDateTime(ticket.updated_at)}</InfoRow>
          </CardContent>
        </Card>
      </div>

      <DeleteTicketDialog ticket={ticketToDelete} onClose={() => setTicketToDelete(null)} onConfirm={handleDelete} />
    </>
  )
}

function AssigneeName({ ticket }: { ticket: Ticket }) {
  if (!ticket.assignee) {
    return <span className="text-muted-foreground">Unassigned</span>
  }
  return (
    <span className="inline-flex items-center gap-2">
      <UserAvatar name={ticket.assignee.name} className="size-6 text-[10px]" />
      {ticket.assignee.name}
    </span>
  )
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}
