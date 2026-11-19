import { Columns3, LayoutDashboard, LifeBuoy, Ticket, Users, X } from 'lucide-react'
import { NavLink } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { isManager } from '@/lib/permissions'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/tickets', label: 'Tickets', icon: Ticket },
  { to: '/kanban', label: 'Kanban Board', icon: Columns3 },
  { to: '/team', label: 'Team', icon: Users, managerOnly: true },
]

interface AppSidebarProps {
  open: boolean // only used on small screens; the sidebar is always visible on desktop
  onClose: () => void
}

export default function AppSidebar({ open, onClose }: AppSidebarProps) {
  const { user } = useAuth()
  // Pages reserved for managers are hidden for developers (the API also refuses them).
  const visibleItems = navItems.filter((item) => !item.managerOnly || isManager(user))

  return (
    <>
      {/* Dark overlay behind the sidebar on mobile */}
      {open && (
        <div className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-blue-900/40">
              <LifeBuoy className="size-5" />
            </div>
            <span className="text-lg font-semibold text-white">Helpdesk</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-sidebar-foreground hover:bg-sidebar-accent lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-3">
          <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">Menu</p>
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-blue-950/40'
                    : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sidebar-border px-6 py-4 text-xs text-sidebar-foreground/60">
          Ticket Management System
        </div>
      </aside>
    </>
  )
}
