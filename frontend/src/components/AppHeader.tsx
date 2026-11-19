import { useState, type FormEvent } from 'react'
import { Bell, Menu, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { formatTicketId } from '@/lib/format'
import { getTickets } from '@/services/ticketService'
import type { Ticket } from '@/types/ticket'

interface AppHeaderProps {
  onMenuClick: () => void
}

export default function AppHeader({ onMenuClick }: AppHeaderProps) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [openTickets, setOpenTickets] = useState<Ticket[] | null>(null)

  function handleSearch(event: FormEvent) {
    event.preventDefault()
    navigate(`/tickets?search=${encodeURIComponent(search.trim())}`)
    setSearch('')
  }

  // Load the latest open tickets each time the notification menu is opened.
  async function handleNotificationsOpen(isOpen: boolean) {
    if (!isOpen) return
    setOpenTickets(null)
    try {
      const response = await getTickets({ status: 'open', per_page: 5 })
      setOpenTickets(response.data)
    } catch {
      setOpenTickets([])
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Open menu">
        <Menu className="size-5" />
      </Button>

      <form onSubmit={handleSearch} className="relative hidden w-full max-w-md sm:block">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tickets by title or requester..."
          className="bg-slate-50 pl-9"
          aria-label="Search tickets"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu onOpenChange={handleNotificationsOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open tickets">
              <Bell className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Latest open tickets</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {openTickets === null && <p className="px-2 py-3 text-sm text-muted-foreground">Loading...</p>}
            {openTickets?.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">No open tickets.</p>}
            {openTickets?.map((ticket) => (
              <DropdownMenuItem key={ticket.id} asChild>
                <Link to={`/tickets/${ticket.id}`} className="flex flex-col items-start gap-0.5">
                  <span className="line-clamp-1 font-medium">{ticket.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatTicketId(ticket.id)} · {ticket.requester_name}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-3 border-l pl-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-semibold text-white">
            SA
          </div>
          <div className="hidden text-sm leading-tight md:block">
            <p className="font-medium">Support Agent</p>
            <p className="text-xs text-muted-foreground">IT Support</p>
          </div>
        </div>
      </div>
    </header>
  )
}
