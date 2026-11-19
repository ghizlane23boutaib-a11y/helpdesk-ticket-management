import { useState, type FormEvent } from 'react'
import { CheckCircle2, LifeBuoy, Loader2 } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage, getValidationErrors } from '@/lib/errors'

// Demo accounts (development only, see the README). Not included in production builds.
const DEMO_ACCOUNTS = [
  { label: 'Sarah Martin – Manager', email: 'sarah.manager@helpdesk.test' },
  { label: 'Ahmed Benali – Developer', email: 'ahmed.dev@helpdesk.test' },
  { label: 'Youssef Karim – Developer', email: 'youssef.dev@helpdesk.test' },
]
const DEMO_PASSWORD = 'Helpdesk@2026'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Page the user wanted before being redirected to the login page.
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await login(email.trim(), password, remember)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      // 422 = wrong credentials, 429 = too many attempts
      setError(getValidationErrors(err).email?.[0] ?? getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left panel (desktop only), same navy style as the sidebar */}
      <aside className="hidden w-[44%] flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white">
            <LifeBuoy className="size-5" />
          </div>
          <span className="text-xl font-semibold text-white">Helpdesk</span>
        </div>
        <div>
          <h2 className="text-3xl leading-tight font-semibold text-white">
            Track, assign and resolve
            <br />
            your team&apos;s support tickets.
          </h2>
          <ul className="mt-8 space-y-3 text-sm">
            {['Real-time dashboard and statistics', 'Kanban board for daily follow-up', 'Ticket assignment for managers'].map(
              (feature) => (
                <li key={feature} className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-blue-400" /> {feature}
                </li>
              ),
            )}
          </ul>
        </div>
        <p className="text-xs text-sidebar-foreground/60">Ticket Management System</p>
      </aside>

      {/* Login form */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white">
              <LifeBuoy className="size-5" />
            </div>
            <span className="text-xl font-semibold">Helpdesk</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in with your team account.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5 rounded-xl border bg-card p-6 shadow-sm">
            {error && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <div>
              <Label htmlFor="email" className="mb-2">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <div>
              <Label htmlFor="password" className="mb-2">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={remember} onCheckedChange={(checked) => setRemember(checked === true)} />
              <Label htmlFor="remember" className="font-normal">
                Remember me
              </Label>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-6 rounded-xl border border-dashed bg-white/60 p-4 text-sm">
              <p className="font-medium">Demo accounts (development only)</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Password: <code className="font-mono">{DEMO_PASSWORD}</code>
              </p>
              <div className="mt-3 space-y-1.5">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => {
                      setEmail(account.email)
                      setPassword(DEMO_PASSWORD)
                      setError(null)
                    }}
                    className="block w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-blue-50"
                  >
                    <span className="font-medium">{account.label}</span>
                    <span className="block text-muted-foreground">{account.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
