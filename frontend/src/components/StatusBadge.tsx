import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS } from '@/lib/ticketOptions'
import { cn } from '@/lib/utils'
import type { TicketStatus } from '@/types/ticket'

const statusStyles: Record<TicketStatus, string> = {
  open: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge variant="outline" className={cn('font-medium', statusStyles[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}
