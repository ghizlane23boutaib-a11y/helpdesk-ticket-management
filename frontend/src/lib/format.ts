// Display helpers shared by several pages.

/** 7 -> "TCK-0007" */
export function formatTicketId(id: number): string {
  return `TCK-${String(id).padStart(4, '0')}`
}

/** "2026-11-19T14:03:05.000000Z" -> "Nov 19, 2026" */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** "2026-11-19T14:03:05.000000Z" -> "Nov 19, 2026, 3:03 PM" */
export function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
