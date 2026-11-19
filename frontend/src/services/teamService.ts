import api from '@/services/api'
import type { TeamResponse } from '@/types/user'

/** Team members and their workload (managers only). */
export async function getTeam(): Promise<TeamResponse> {
  const response = await api.get<TeamResponse>('/team')
  return response.data
}
