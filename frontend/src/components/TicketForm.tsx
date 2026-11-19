import { useState, type FormEvent } from 'react'
import AssigneeSelect from '@/components/AssigneeSelect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
  STATUSES,
  STATUS_LABELS,
} from '@/lib/ticketOptions'
import type { TicketCategory, TicketFormData, TicketPriority, TicketStatus, ValidationErrors } from '@/types/ticket'
import type { TeamMember } from '@/types/user'

type FormErrors = Partial<Record<keyof TicketFormData, string>>

// Same rules as the Laravel Form Requests, so most errors are shown before sending.
function validate(values: TicketFormData): FormErrors {
  const errors: FormErrors = {}

  if (!values.title.trim()) errors.title = 'Title is required.'
  else if (values.title.length > 255) errors.title = 'Title must be 255 characters or less.'

  if (!values.requester_name.trim()) errors.requester_name = 'Requester name is required.'
  else if (values.requester_name.length > 100) errors.requester_name = 'Requester name must be 100 characters or less.'

  if (!values.description.trim()) errors.description = 'Description is required.'
  else if (values.description.length > 5000) errors.description = 'Description must be 5000 characters or less.'

  return errors
}

interface TicketFormProps {
  initialValues: TicketFormData
  submitLabel: string
  showStatus?: boolean // the status is only editable after creation
  // Shown to managers only: the developers a ticket can be assigned to.
  assignableDevelopers?: TeamMember[]
  showAssignee?: boolean
  serverErrors?: ValidationErrors // 422 errors returned by Laravel
  onSubmit: (values: TicketFormData) => Promise<void>
  onCancel: () => void
}

export default function TicketForm({
  initialValues,
  submitLabel,
  showStatus = false,
  assignableDevelopers = [],
  showAssignee = false,
  serverErrors = {},
  onSubmit,
  onCancel,
}: TicketFormProps) {
  const [values, setValues] = useState<TicketFormData>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  function updateField<K extends keyof TicketFormData>(field: K, value: TicketFormData[K]) {
    setValues({ ...values, [field]: value })
    setErrors({ ...errors, [field]: undefined }) // clear the error while the user fixes it
  }

  // Client-side error first, otherwise the first server-side error for this field.
  function errorFor(field: keyof TicketFormData): string | undefined {
    return errors[field] ?? serverErrors[field]?.[0]
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({ ...values, title: values.title.trim(), requester_name: values.requester_name.trim() })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field id="title" label="Title" error={errorFor('title')} className="md:col-span-2">
          <Input
            id="title"
            value={values.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="e.g. Cannot connect to the VPN"
            aria-invalid={!!errorFor('title')}
          />
        </Field>

        <Field id="requester_name" label="Requester name" error={errorFor('requester_name')}>
          <Input
            id="requester_name"
            value={values.requester_name}
            onChange={(event) => updateField('requester_name', event.target.value)}
            placeholder="e.g. Sara Bennani"
            aria-invalid={!!errorFor('requester_name')}
          />
        </Field>

        <Field id="category" label="Category" error={errorFor('category')}>
          <Select value={values.category} onValueChange={(value) => updateField('category', value as TicketCategory)}>
            <SelectTrigger id="category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field id="priority" label="Priority" error={errorFor('priority')}>
          <Select value={values.priority} onValueChange={(value) => updateField('priority', value as TicketPriority)}>
            <SelectTrigger id="priority" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRIORITIES.map((priority) => (
                <SelectItem key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {showStatus && (
          <Field id="status" label="Status" error={errorFor('status')}>
            <Select value={values.status} onValueChange={(value) => updateField('status', value as TicketStatus)}>
              <SelectTrigger id="status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}

        {showAssignee && (
          <Field id="assigned_to" label="Assigned to" error={errorFor('assigned_to')}>
            <AssigneeSelect
              id="assigned_to"
              value={values.assigned_to}
              developers={assignableDevelopers}
              onChange={(developerId) => updateField('assigned_to', developerId)}
            />
          </Field>
        )}

        <Field id="description" label="Description" error={errorFor('description')} className="md:col-span-2">
          <Textarea
            id="description"
            className="min-h-32"
            value={values.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="Describe the problem and the steps to reproduce it."
            aria-invalid={!!errorFor('description')}
          />
        </Field>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}

// Label + input + error message.
function Field({ id, label, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2">
        {label}
      </Label>
      {children}
      {error && <p className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  )
}
