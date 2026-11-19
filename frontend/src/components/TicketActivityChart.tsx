import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TicketStats } from '@/types/ticket'

// "2026-11-19" -> "Nov 19" (T00:00:00 keeps the date in the local time zone)
function shortDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TicketActivityChart({ activity }: { activity: TicketStats['activity'] }) {
  const data = activity.map((day) => ({ label: shortDate(day.date), created: day.created }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="createdFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="#64748b" />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="#64748b" />
        <Tooltip
          formatter={(value) => [value, 'Tickets created']}
          contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
        />
        <Area type="monotone" dataKey="created" stroke="#4f46e5" strokeWidth={2.5} fill="url(#createdFill)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}
