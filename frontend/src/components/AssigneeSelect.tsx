import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Ticket } from '@/types/ticket'
import type { TeamMember } from '@/types/user'

const UNASSIGNED = 'unassigned' // Radix Select items cannot have an empty value

interface AssigneeSelectProps {
  id?: string
  value: number | null
  developers: TeamMember[]
  // The current assignee, so their name is shown even before the developer list has loaded.
  currentAssignee?: Ticket['assignee']
  disabled?: boolean
  size?: 'sm' | 'default'
  className?: string
  onChange: (developerId: number | null) => void
}

/** Manager-only selector to assign a ticket to a developer (or leave it unassigned). */
export default function AssigneeSelect({
  id,
  value,
  developers,
  currentAssignee,
  disabled,
  size = 'default',
  className,
  onChange,
}: AssigneeSelectProps) {
  const options = developers.map(({ id, name }) => ({ id, name }))
  if (currentAssignee && !options.some((option) => option.id === currentAssignee.id)) {
    options.push(currentAssignee)
  }

  return (
    <Select
      value={value === null ? UNASSIGNED : String(value)}
      disabled={disabled}
      onValueChange={(newValue) => onChange(newValue === UNASSIGNED ? null : Number(newValue))}
    >
      <SelectTrigger id={id} size={size} className={cn('w-full', className)} aria-label="Assign to">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
        {options.map((developer) => (
          <SelectItem key={developer.id} value={String(developer.id)}>
            {developer.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
