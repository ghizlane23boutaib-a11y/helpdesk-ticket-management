import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import PageHeader from '@/components/PageHeader'
import TicketForm from '@/components/TicketForm'
import { Card, CardContent } from '@/components/ui/card'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'
import { EMPTY_TICKET_FORM } from '@/lib/ticketOptions'
import { createTicket } from '@/services/ticketService'
import type { TicketFormData, ValidationErrors } from '@/types/ticket'

export default function TicketCreatePage() {
  const navigate = useNavigate()
  const [serverErrors, setServerErrors] = useState<ValidationErrors>({})

  async function handleSubmit(values: TicketFormData) {
    setServerErrors({})
    try {
      const ticket = await createTicket(values)
      toast.success('Ticket created successfully.')
      navigate(`/tickets/${ticket.id}`)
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
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/tickets')}
          />
        </CardContent>
      </Card>
    </div>
  )
}
