import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { TicketStats } from '@/types/ticket'

export default function StatusDistributionChart({ stats }: { stats: TicketStats }) {
  // Same colors as the status badges.
  const data = [
    { name: 'Open', value: stats.open, color: '#2563eb' },
    { name: 'In Progress', value: stats.in_progress, color: '#f59e0b' },
    { name: 'Resolved', value: stats.resolved, color: '#10b981' },
  ]

  function percentage(value: number): number {
    return stats.total === 0 ? 0 : Math.round((value / stats.total) * 100)
  }

  return (
    <div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={85} paddingAngle={2}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} />
          </PieChart>
        </ResponsiveContainer>
        {/* Total in the middle of the donut */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold">{stats.total}</span>
          <span className="text-xs text-muted-foreground">tickets</span>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="text-muted-foreground">
              {entry.value} <span className="text-xs">({percentage(entry.value)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
