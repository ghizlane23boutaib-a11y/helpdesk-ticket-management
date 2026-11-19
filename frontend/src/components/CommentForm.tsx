import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

const MAX_LENGTH = 2000 // same limit as the Laravel StoreCommentRequest

interface CommentFormProps {
  onSubmit: (content: string) => Promise<boolean> // returns true when the comment was saved
}

export default function CommentForm({ onSubmit }: CommentFormProps) {
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const text = content.trim()
    if (!text) {
      setError('Please write a comment first.')
      return
    }
    if (text.length > MAX_LENGTH) {
      setError(`Comments must be ${MAX_LENGTH} characters or less.`)
      return
    }

    setSubmitting(true)
    const saved = await onSubmit(text)
    setSubmitting(false)
    if (saved) setContent('') // keep the text if saving failed, so it is not lost
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="comment" className="sr-only">
        Add a comment
      </label>
      <Textarea
        id="comment"
        value={content}
        onChange={(event) => {
          setContent(event.target.value)
          setError(null)
        }}
        placeholder="Write an update or a reply..."
        className="min-h-24 bg-white"
        aria-invalid={!!error}
      />
      <div className="mt-2 flex items-center justify-between gap-4">
        <p className={error ? 'text-sm text-destructive' : 'text-xs text-muted-foreground'}>
          {error ?? `${content.length}/${MAX_LENGTH}`}
        </p>
        <Button type="submit" size="sm" disabled={submitting}>
          <Send /> {submitting ? 'Posting...' : 'Add comment'}
        </Button>
      </div>
    </form>
  )
}
