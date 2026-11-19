import { MessageSquare } from 'lucide-react'
import RoleBadge from '@/components/RoleBadge'
import UserAvatar from '@/components/UserAvatar'
import { formatDateTime } from '@/lib/format'
import type { Comment } from '@/types/ticket'

export default function CommentList({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <MessageSquare className="size-8 text-slate-300" />
        <p className="mt-2 text-sm font-medium">No comments yet</p>
        <p className="text-sm text-muted-foreground">Be the first to add an update on this ticket.</p>
      </div>
    )
  }

  return (
    <ul className="space-y-4">
      {comments.map((comment) => (
        <li key={comment.id} className="flex gap-3">
          {comment.author ? (
            <UserAvatar name={comment.author.name} className="size-8 text-xs" />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <MessageSquare className="size-4" />
            </div>
          )}
          <div className="min-w-0 flex-1 rounded-lg border bg-slate-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {comment.author ? (
                <>
                  <span className="text-sm font-medium">{comment.author.name}</span>
                  <RoleBadge role={comment.author.role} className="px-1.5 py-0 text-[11px]" />
                </>
              ) : (
                // Comments written before user accounts existed have no known author.
                <span className="text-sm text-muted-foreground italic">Unknown author</span>
              )}
              <time dateTime={comment.created_at} className="text-xs text-muted-foreground">
                · {formatDateTime(comment.created_at)}
              </time>
            </div>
            {/* whitespace-pre-line keeps the line breaks typed by the user */}
            <p className="mt-1 text-sm break-words whitespace-pre-line text-slate-700">{comment.content}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
