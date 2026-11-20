import api from '@/services/api'
import type {
  PaginatedResponse,
  Ticket,
  TicketFilters,
  TicketFormData,
  TicketStats,
} from '@/types/ticket'

// One function per API endpoint. Single resources are wrapped in "data" by Laravel.

export async function getTickets(filters: TicketFilters = {}): Promise<PaginatedResponse<Ticket>> {
  const response = await api.get<PaginatedResponse<Ticket>>('/tickets', { params: filters })
  return response.data
}

export async function getTicket(id: number): Promise<Ticket> {
  const response = await api.get<{ data: Ticket }>(`/tickets/${id}`)
  return response.data.data
}

// New tickets always start as "open"; only managers may send assigned_to.
export type NewTicketData = Omit<TicketFormData, 'status' | 'assigned_to'> & { assigned_to?: number | null }

export async function createTicket(data: NewTicketData): Promise<Ticket> {
  const response = await api.post<{ data: Ticket }>('/tickets', data)
  return response.data.data
}

// Partial<> allows sending only some fields, e.g. { status: 'resolved' }.
export async function updateTicket(id: number, data: Partial<TicketFormData>): Promise<Ticket> {
  const response = await api.patch<{ data: Ticket }>(`/tickets/${id}`, data)
  return response.data.data
}

export async function deleteTicket(id: number): Promise<void> {
  await api.delete(`/tickets/${id}`)
}

export async function getTicketStats(): Promise<TicketStats> {
  const response = await api.get<{ data: TicketStats }>('/tickets/stats')
  return response.data.data
}
