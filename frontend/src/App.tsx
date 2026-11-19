import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import AuthProvider from '@/components/AuthProvider'
import ProtectedRoute from '@/components/ProtectedRoute'
import AppLayout from '@/layouts/AppLayout'

// Each page is loaded only when it is first visited (code splitting).
// This keeps the initial download small; see the <Suspense> in AppLayout.
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const TicketsPage = lazy(() => import('@/pages/TicketsPage'))
const TicketCreatePage = lazy(() => import('@/pages/TicketCreatePage'))
const TicketDetailsPage = lazy(() => import('@/pages/TicketDetailsPage'))
const TicketEditPage = lazy(() => import('@/pages/TicketEditPage'))
const KanbanPage = lazy(() => import('@/pages/KanbanPage'))
const TeamPage = lazy(() => import('@/pages/TeamPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={null}>
          <Routes>
            <Route path="login" element={<LoginPage />} />

            {/* Everything else requires a logged-in user */}
            <Route element={<ProtectedRoute />}>
              {/* Every page is rendered inside the layout (sidebar + header) */}
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="tickets" element={<TicketsPage />} />
                <Route path="tickets/new" element={<TicketCreatePage />} />
                <Route path="tickets/:id" element={<TicketDetailsPage />} />
                <Route path="kanban" element={<KanbanPage />} />

                {/* Manager-only pages (the API enforces the same rules) */}
                <Route element={<ProtectedRoute managerOnly />}>
                  <Route path="tickets/:id/edit" element={<TicketEditPage />} />
                  <Route path="team" element={<TeamPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>

      {/* Success and error notifications (toast.success / toast.error) */}
      <Toaster position="top-right" richColors closeButton />
    </BrowserRouter>
  )
}

export default App
