import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import DeleteTicketDialog from '@/components/DeleteTicketDialog'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import TicketTable from '@/components/TicketTable'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '@/lib/ticketOptions'
import { deleteTicket, getTickets } from '@/services/ticketService'
import type { PaginatedResponse, Ticket, TicketFilters, TicketPriority, TicketStatus } from '@/types/ticket'

const ALL = 'all' // Radix Select items cannot have an empty value

export default function TicketsPage() {
  // The filters live in the URL (e.g. /tickets?status=open&page=2),
  // so they survive a page refresh and can be linked from the dashboard.
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const status = searchParams.get('status') ?? ''
  const priority = searchParams.get('priority') ?? ''
  const assignee = searchParams.get('assignee') ?? '' // "me" or "unassigned"
  const page = Number(searchParams.get('page') ?? 1)

  const [result, setResult] = useState<PaginatedResponse<Ticket> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false // ignore responses from outdated requests

    async function loadTickets() {
      setLoading(true)
      setError(null)
      try {
        const data = await getTickets({
          search: search || undefined,
          status: (status || undefined) as TicketStatus | undefined,
          priority: (priority || undefined) as TicketPriority | undefined,
          assignee: (assignee || undefined) as TicketFilters['assignee'],
          page,
        })
        if (!ignore) setResult(data)
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err))
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadTickets()
    return () => {
      ignore = true
    }
  }, [search, status, priority, assignee, page, reloadKey])

  // Changes one filter in the URL and goes back to page 1.
  function updateFilter(name: string, value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(name, value)
    else params.delete(name)
    params.delete('page')
    setSearchParams(params)
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateFilter('search', String(formData.get('search') ?? '').trim())
  }

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
  }

  async function handleDelete(ticket: Ticket) {
    try {
      await deleteTicket(ticket.id)
      toast.success('Ticket deleted successfully.')
      setTicketToDelete(null)

      // If we deleted the last ticket of a page, go back one page.
      if (result && result.data.length === 1 && page > 1) goToPage(page - 1)
      else setReloadKey(reloadKey + 1)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const hasFilters = Boolean(search || status || priority || assignee)

  return (
    <>
      <PageHeader
        title="Tickets"
        description="Search, filter and manage all support tickets."
        actions={
          <Button asChild>
            <Link to="/tickets/new">
              <Plus /> New Ticket
            </Link>
          </Button>
        }
      />

      <Card className="gap-0 py-0">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
          {/* key={search}: the form is reset when the search changes from outside (e.g. header search) */}
          <form key={search} onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="search"
              defaultValue={search}
              placeholder="Search by title or requester..."
              className="pl-9"
              aria-label="Search tickets"
            />
          </form>

          <div className="grid grid-cols-2 gap-3 md:flex">
            <Select value={status || ALL} onValueChange={(value) => updateFilter('status', value === ALL ? '' : value)}>
              <SelectTrigger className="w-full md:w-40" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                {STATUSES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priority || ALL} onValueChange={(value) => updateFilter('priority', value === ALL ? '' : value)}>
              <SelectTrigger className="w-full md:w-40" aria-label="Filter by priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All priorities</SelectItem>
                {PRIORITIES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {PRIORITY_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={assignee || ALL} onValueChange={(value) => updateFilter('assignee', value === ALL ? '' : value)}>
              <SelectTrigger className="col-span-2 w-full md:w-44" aria-label="Filter by assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All assignees</SelectItem>
                <SelectItem value="me">Assigned to me</SelectItem>
                <SelectItem value="unassigned">Unassigned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasFilters && (
            <Button variant="ghost" onClick={() => setSearchParams({})}>
              <X /> Clear
            </Button>
          )}
        </div>

        {/* Content */}
        {error ? (
          <div className="p-4">
            <ErrorState message={error} onRetry={() => setReloadKey(reloadKey + 1)} />
          </div>
        ) : loading && !result ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((row) => (
              <Skeleton key={row} className="h-10 w-full" />
            ))}
          </div>
        ) : result && result.data.length === 0 ? (
          <EmptyState
            title={hasFilters ? 'No matching tickets' : 'No tickets yet'}
            description={hasFilters ? 'Try another search or clear the filters.' : 'Create your first ticket to get started.'}
          />
        ) : (
          result && (
            // Slightly faded while a new page/filter is loading.
            <div className={loading ? 'opacity-60 transition-opacity' : ''}>
              <TicketTable tickets={result.data} onDelete={setTicketToDelete} />
              <Pagination meta={result.meta} onPageChange={goToPage} />
            </div>
          )
        )}
      </Card>

      <DeleteTicketDialog ticket={ticketToDelete} onClose={() => setTicketToDelete(null)} onConfirm={handleDelete} />
    </>
  )
}
