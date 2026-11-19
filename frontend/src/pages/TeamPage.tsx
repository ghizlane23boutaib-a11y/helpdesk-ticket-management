import { useEffect, useState } from 'react'
import { UserX } from 'lucide-react'
import { Link } from 'react-router'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import RoleBadge from '@/components/RoleBadge'
import UserAvatar from '@/components/UserAvatar'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getErrorMessage } from '@/lib/errors'
import { getTeam } from '@/services/teamService'
import type { TeamResponse } from '@/types/user'

/** Team members and their current workload (managers only). */
export default function TeamPage() {
  const [team, setTeam] = useState<TeamResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadTeam() {
      setError(null)
      try {
        const data = await getTeam()
        if (!ignore) setTeam(data)
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err))
      }
    }

    loadTeam()
    return () => {
      ignore = true
    }
  }, [reloadKey])

  return (
    <>
      <PageHeader title="Team" description="Team members and the tickets currently assigned to them." />

      {error && <ErrorState message={error} onRetry={() => setReloadKey(reloadKey + 1)} />}
      {!error && !team && <Skeleton className="h-72 rounded-xl bg-white" />}

      {team && (
        <div className="space-y-6">
          <Link
            to="/tickets?assignee=unassigned"
            className="flex items-center justify-between rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:max-w-sm"
          >
            <div>
              <p className="text-sm text-muted-foreground">Unassigned tickets (not resolved)</p>
              <p className="mt-1 text-3xl font-semibold">{team.meta.unassigned_tickets_count}</p>
            </div>
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <UserX className="size-6" />
            </div>
          </Link>

          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="pl-4">Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Open</TableHead>
                  <TableHead className="text-right">In progress</TableHead>
                  <TableHead className="pr-4 text-right">Resolved</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {team.data.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={member.name} />
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <RoleBadge role={member.role} />
                    </TableCell>
                    {member.role === 'developer' ? (
                      <>
                        <TableCell className="text-right font-medium">{member.open_tickets_count}</TableCell>
                        <TableCell className="text-right font-medium">{member.in_progress_tickets_count}</TableCell>
                        <TableCell className="pr-4 text-right font-medium">{member.resolved_tickets_count}</TableCell>
                      </>
                    ) : (
                      <TableCell colSpan={3} className="pr-4 text-right text-xs text-muted-foreground">
                        Assigns tickets to the team
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}
    </>
  )
}
