import { cn } from '@/lib/utils'

/** "Sarah Martin" -> "SM" */
function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-semibold text-white',
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  )
}
