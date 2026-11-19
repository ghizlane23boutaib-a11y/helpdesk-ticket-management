import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PaginatedResponse } from '@/types/ticket'

interface PaginationProps {
  meta: PaginatedResponse<unknown>['meta']
  onPageChange: (page: number) => void
}

export default function Pagination({ meta, onPageChange }: PaginationProps) {
  const { current_page, last_page, from, to, total } = meta

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 text-sm sm:flex-row">
      <p className="text-muted-foreground">
        Showing <span className="font-medium text-foreground">{from ?? 0}</span>–
        <span className="font-medium text-foreground">{to ?? 0}</span> of{' '}
        <span className="font-medium text-foreground">{total}</span> tickets
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
        >
          <ChevronLeft /> Previous
        </Button>
        <span className="px-2 text-muted-foreground">
          Page {current_page} of {last_page}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
        >
          Next <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
