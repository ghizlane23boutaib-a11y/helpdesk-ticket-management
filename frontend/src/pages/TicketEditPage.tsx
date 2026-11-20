import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import TicketForm from '@/components/TicketForm'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useDevelopers } from '@/hooks/useDevelopers'
import { useTicket } from '@/hooks/useTicket'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { formatTicketId } from '@/lib/format'
import { updateTicket } from '@/services/ticketService'
import type { TicketFormData, ValidationErrors } from '@/types/ticket'

export default function TicketEditPage() {
  const navigate = useNavigate()
  const id = Number(useParams().id)
  const { ticket, loading, error, reload } = useTicket(id)
  const developers = useDevelopers(true) // this page is only reachable by managers
  const [serverErrors, setServerErrors] = useState<ValidationErrors>({})

  async function handleSubmit(values: TicketFormData) {
    setServerErrors({})
    try {
      await updateTicket(id, values)
      toast.success('Ticket updated successfully.')
      navigate(`/tickets/${id}`)
    } catch (err) {
      setServerErrors(getValidationErrors(err))
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Edit ticket"
        description={ticket ? `${formatTicketId(ticket.id)} – ${ticket.title}` : undefined}
      />

      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && <Skeleton className="h-96 rounded-xl bg-white" />}

      {ticket && !loading && (
        <Card>
          <CardContent>
            <TicketForm
              initialValues={{
                title: ticket.title,
                description: ticket.description,
                requester_name: ticket.requester_name,
                category: ticket.category,
                priority: ticket.priority,
                status: ticket.status,
                assigned_to: ticket.assigned_to,
              }}
              submitLabel="Save changes"
              showStatus
              showAssignee
              assignableDevelopers={developers}
              serverErrors={serverErrors}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/tickets/${id}`)}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
