import type { TicketCategory, TicketFormData, TicketPriority, TicketStatus } from '@/types/ticket'

// Human-readable labels for the values stored in the database.

export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  hardware: 'Hardware',
  software: 'Software',
  network: 'Network',
  account: 'Account',
  other: 'Other',
}

export const STATUSES = Object.keys(STATUS_LABELS) as TicketStatus[]
export const PRIORITIES = Object.keys(PRIORITY_LABELS) as TicketPriority[]
export const CATEGORIES = Object.keys(CATEGORY_LABELS) as TicketCategory[]

// Starting values of the "New ticket" form.
export const EMPTY_TICKET_FORM: TicketFormData = {
  title: '',
  description: '',
  requester_name: '',
  category: 'software',
  priority: 'medium',
  status: 'open',
  assigned_to: null,
}
