import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { formatTicketId } from '@/lib/format'
import type { Ticket } from '@/types/ticket'

interface DeleteTicketDialogProps {
  ticket: Ticket | null // the dialog is open when a ticket is given
  onClose: () => void
  onConfirm: (ticket: Ticket) => Promise<void>
}

export default function DeleteTicketDialog({ ticket, onClose, onConfirm }: DeleteTicketDialogProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!ticket) return
    setDeleting(true)
    try {
      await onConfirm(ticket)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog open={ticket !== null} onOpenChange={(open) => !open && !deleting && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this ticket?</AlertDialogTitle>
          <AlertDialogDescription>
            {ticket && (
              <>
                <strong>
                  {formatTicketId(ticket.id)} – {ticket.title}
                </strong>{' '}
                and all its comments will be permanently deleted. This cannot be undone.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          {/* A normal button (not AlertDialogAction) so the dialog stays open while deleting */}
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete ticket'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
