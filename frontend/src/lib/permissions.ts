import type { Ticket } from '@/types/ticket'
import type { User } from '@/types/user'

// These rules only decide what the UI shows. The Laravel API enforces the same
// rules (App\Policies\TicketPolicy), so hiding a button is never the only protection.

export function isManager(user: User | null): boolean {
  return user?.role === 'manager'
}

/** Edit, delete, prioritize and assign tickets; see the team page. */
export function canManageTickets(user: User | null): boolean {
  return isManager(user)
}

/** Managers, or the developer the ticket is assigned to. */
export function canChangeStatus(user: User | null, ticket: Ticket): boolean {
  return isManager(user) || (user !== null && ticket.assigned_to === user.id)
}
