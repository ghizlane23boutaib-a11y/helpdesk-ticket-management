export type UserRole = 'manager' | 'developer'

// The logged-in user (GET /api/user).
export interface User {
  id: number
  name: string
  email: string
  role: UserRole
}

// A team member with their workload (GET /api/team, managers only).
export interface TeamMember extends User {
  open_tickets_count: number
  in_progress_tickets_count: number
  resolved_tickets_count: number
}

export interface TeamResponse {
  data: TeamMember[]
  meta: { unassigned_tickets_count: number }
}
