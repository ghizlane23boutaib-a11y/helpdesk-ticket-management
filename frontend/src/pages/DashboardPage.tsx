import { lazy, Suspense, useEffect, useState } from 'react'
import { CheckCircle2, CircleDot, Clock, Plus, Ticket as TicketIcon } from 'lucide-react'
import { Link } from 'react-router'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import TicketTable from '@/components/TicketTable'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { getTickets, getTicketStats } from '@/services/ticketService'
import type { Ticket, TicketStats } from '@/types/ticket'

// The charts library (Recharts) is large, so the charts are downloaded separately.
// The stat cards and recent tickets can be shown before the charts are ready.
const TicketActivityChart = lazy(() => import('@/components/TicketActivityChart'))
const StatusDistributionChart = lazy(() => import('@/components/StatusDistributionChart'))

export default function DashboardPage() {
  const [stats, setStats] = useState<TicketStats | null>(null)
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0) // incremented by "Try again"

  useEffect(() => {
    async function loadDashboard() {
      setError(null)
      setStats(null)
      try {
        // Run both requests at the same time.
        const [statsData, ticketsData] = await Promise.all([getTicketStats(), getTickets({ per_page: 5 })])
        setStats(statsData)
        setRecentTickets(ticketsData.data)
      } catch (err) {
        setError(getErrorMessage(err))
      }
    }

    loadDashboard()
  }, [reloadKey])

  const newTicketButton = (
    <Button asChild>
      <Link to="/tickets/new">
        <Plus /> New Ticket
      </Link>
    </Button>
  )

  return (
    <>
      <PageHeader title="Overview" description="A summary of your helpdesk activity." actions={newTicketButton} />

      {error && <ErrorState message={error} onRetry={() => setReloadKey(reloadKey + 1)} />}

      {!error && !stats && <DashboardSkeleton />}

      {stats && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total tickets" value={stats.total} icon={TicketIcon} to="/tickets" iconClassName="bg-violet-100 text-violet-600" />
            <StatCard title="Open" value={stats.open} icon={CircleDot} to="/tickets?status=open" iconClassName="bg-blue-100 text-blue-600" />
            <StatCard title="In progress" value={stats.in_progress} icon={Clock} to="/tickets?status=in_progress" iconClassName="bg-amber-100 text-amber-600" />
            <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} to="/tickets?status=resolved" iconClassName="bg-emerald-100 text-emerald-600" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Ticket activity</CardTitle>
                <CardDescription>Tickets created during the last 14 days</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<Skeleton className="h-[260px] w-full" />}>
                  <TicketActivityChart activity={stats.activity} />
                </Suspense>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status distribution</CardTitle>
                <CardDescription>All tickets by current status</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<Skeleton className="h-[320px] w-full" />}>
                  <StatusDistributionChart stats={stats} />
                </Suspense>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-0 pb-0">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Recent tickets</CardTitle>
                <CardDescription className="mt-1.5">The 5 most recently created tickets</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/tickets">View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="border-t px-0">
              {recentTickets.length > 0 ? (
                <TicketTable tickets={recentTickets} />
              ) : (
                <EmptyState title="No tickets yet" description="Create your first ticket to see it here." action={newTicketButton} />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-24 rounded-xl bg-white" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl bg-white lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl bg-white" />
      </div>
      <Skeleton className="h-64 rounded-xl bg-white" />
    </div>
  )
}
