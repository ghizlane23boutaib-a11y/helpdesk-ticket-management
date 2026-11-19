// These types mirror the JSON returned by the Laravel API.
import type { UserRole } from '@/types/user'

export type TicketStatus = 'open' | 'in_progress' | 'resolved'
export type TicketPriority = 'low' | 'medium' | 'high'
export type TicketCategory = 'hardware' | 'software' | 'network' | 'account' | 'other'

export interface Ticket {
  id: number
  title: string
  description: string
  requester_name: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  assigned_to: number | null
  assignee: { id: number; name: string } | null
  comments_count?: number // only returned by the list endpoint
  created_at: string
  updated_at: string
}

export interface Comment {
  id: number
  ticket_id: number
  content: string
  // null for comments written before user accounts existed
  author: { id: number; name: string; role: UserRole } | null
  created_at: string
  updated_at: string
}

// The fields a user can fill in the create/edit form.
export interface TicketFormData {
  title: string
  description: string
  requester_name: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  assigned_to: number | null // only managers can change it
}

// Query parameters accepted by GET /api/tickets.
export interface TicketFilters {
  search?: string
  status?: TicketStatus
  priority?: TicketPriority
  assignee?: 'me' | 'unassigned'
  page?: number
  per_page?: number
}

// Laravel's paginated resource response.
export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
}

export interface TicketStats {
  total: number
  open: number
  in_progress: number
  resolved: number
  activity: { date: string; created: number }[]
}

// Laravel 422 validation errors: { field: ["message", ...] }
export type ValidationErrors = Record<string, string[]>
