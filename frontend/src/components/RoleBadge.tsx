import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types/user'

const roleStyles: Record<UserRole, string> = {
  manager: 'bg-violet-50 text-violet-700 border-violet-200',
  developer: 'bg-blue-50 text-blue-700 border-blue-200',
}

const roleLabels: Record<UserRole, string> = {
  manager: 'Manager',
  developer: 'Developer',
}

export default function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  return (
    <Badge variant="outline" className={cn('font-medium', roleStyles[role], className)}>
      {roleLabels[role]}
    </Badge>
  )
}
