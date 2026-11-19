import { useState } from 'react'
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
          <Outlet />
        </main>
      </div>
    </div>
  )
}
