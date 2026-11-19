import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import PageHeader from '@/components/PageHeader'
import TicketForm from '@/components/TicketForm'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { useDevelopers } from '@/hooks/useDevelopers'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { canManageTickets } from '@/lib/permissions'
import { EMPTY_TICKET_FORM } from '@/lib/ticketOptions'
import { createTicket } from '@/services/ticketService'
import type { TicketFormData, ValidationErrors } from '@/types/ticket'

export default function TicketCreatePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const canAssign = canManageTickets(user) // only managers can assign tickets
  const developers = useDevelopers(canAssign)
  const [serverErrors, setServerErrors] = useState<ValidationErrors>({})

  async function handleSubmit(values: TicketFormData) {
    setServerErrors({})
    // New tickets always start as "open", so the status is not sent.
    const { title, description, requester_name, category, priority } = values
    const ticket = { title, description, requester_name, category, priority }

    try {
      const created = await createTicket(canAssign ? { ...ticket, assigned_to: values.assigned_to } : ticket)
      toast.success('Ticket created successfully.')
      navigate(`/tickets/${created.id}`)
    } catch (err) {
      setServerErrors(getValidationErrors(err))
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="New ticket" description="Describe the issue so the support team can help." />
      <Card>
        <CardContent>
          <TicketForm
            initialValues={EMPTY_TICKET_FORM}
            submitLabel="Create ticket"
            showAssignee={canAssign}
            assignableDevelopers={developers}
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/tickets')}
          />
        </CardContent>
      </Card>
    </div>
  )
}
