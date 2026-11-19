import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: number
  icon: LucideIcon
  iconClassName: string // background and text color of the icon circle
  to: string // the ticket list, filtered for this statistic
}

export default function StatCard({ title, value, icon: Icon, iconClassName, to }: StatCardProps) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
      </div>
      <div className={cn('flex size-12 items-center justify-center rounded-xl', iconClassName)}>
        <Icon className="size-6" />
      </div>
    </Link>
  )
}
