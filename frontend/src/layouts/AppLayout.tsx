import { Suspense, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Outlet } from 'react-router'
import AppHeader from '@/components/AppHeader'
import AppSidebar from '@/components/AppSidebar'

// Shared page frame: sidebar on the left, header on top, page content below.
export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64">
        <AppHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {/* Shown while a lazily loaded page is being downloaded */}
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

function PageLoader() {
  return (
    <div className="flex justify-center py-24 text-muted-foreground" role="status">
      <Loader2 className="size-6 animate-spin" />
      <span className="sr-only">Loading page...</span>
    </div>
  )
}
