import { useEffect, useState } from 'react'
import { getTeam } from '@/services/teamService'
import type { TeamMember } from '@/types/user'

/**
 * Loads the developers a ticket can be assigned to.
 * Only managers can call the team endpoint, so pass enabled = false for developers.
 */
export function useDevelopers(enabled: boolean) {
  const [developers, setDevelopers] = useState<TeamMember[]>([])

  useEffect(() => {
    if (!enabled) return

    let ignore = false
    getTeam()
      .then((team) => {
        if (!ignore) setDevelopers(team.data.filter((member) => member.role === 'developer'))
      })
      .catch(() => {
        if (!ignore) setDevelopers([])
      })
    return () => {
      ignore = true
    }
  }, [enabled])

  return developers
}
