import { Badge } from '@/components/ui/badge'
import { PRIORITY_LABELS } from '@/lib/ticketOptions'
import { cn } from '@/lib/utils'
import type { TicketPriority } from '@/types/ticket'

const priorityStyles: Record<TicketPriority, string> = {
  low: 'bg-slate-50 text-slate-600 border-slate-200',
  medium: 'bg-violet-50 text-violet-700 border-violet-200',
  high: 'bg-red-50 text-red-700 border-red-200',
}

const dotStyles: Record<TicketPriority, string> = {
  low: 'bg-slate-400',
  medium: 'bg-violet-500',
  high: 'bg-red-500',
}

export default function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', priorityStyles[priority])}>
      <span className={cn('size-1.5 rounded-full', dotStyles[priority])} />
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}
