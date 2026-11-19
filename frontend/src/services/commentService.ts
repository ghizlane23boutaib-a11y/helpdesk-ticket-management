import api from '@/services/api'
import type { Comment } from '@/types/ticket'

export async function getComments(ticketId: number): Promise<Comment[]> {
  const response = await api.get<{ data: Comment[] }>(`/tickets/${ticketId}/comments`)
  return response.data.data
}

export async function addComment(ticketId: number, content: string): Promise<Comment> {
  const response = await api.post<{ data: Comment }>(`/tickets/${ticketId}/comments`, { content })
  return response.data.data
}
