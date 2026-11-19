import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import CommentForm from '@/components/CommentForm'
import CommentList from '@/components/CommentList'
import ErrorState from '@/components/ErrorState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { addComment, getComments } from '@/services/commentService'
import type { Comment } from '@/types/ticket'

// Comments section of the ticket details page: loads, lists and adds comments.
export default function TicketComments({ ticketId }: { ticketId: number }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0) // incremented to fetch the comments again

  useEffect(() => {
    let ignore = false

    async function loadComments() {
      setError(null)
      try {
        const data = await getComments(ticketId)
        if (!ignore) setComments(data)
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err))
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadComments()
    return () => {
      ignore = true
    }
  }, [ticketId, reloadKey])

  async function handleAddComment(content: string): Promise<boolean> {
    try {
      await addComment(ticketId, content)
      toast.success('Comment added.')
      setReloadKey(reloadKey + 1) // refresh the list from the API
      return true
    } catch (err) {
      toast.error(getErrorMessage(err))
      return false
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments {!loading && !error && `(${comments.length})`}</CardTitle>
        <CardDescription>Updates and replies on this ticket, oldest first.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {error && <ErrorState message={error} onRetry={() => setReloadKey(reloadKey + 1)} />}
        {!loading && !error && <CommentList comments={comments} />}

        <div className="border-t pt-5">
          <CommentForm onSubmit={handleAddComment} />
        </div>
      </CardContent>
    </Card>
  )
}
