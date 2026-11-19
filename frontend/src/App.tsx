import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import AppLayout from '@/layouts/AppLayout'
import DashboardPage from '@/pages/DashboardPage'
import KanbanPage from '@/pages/KanbanPage'
import NotFoundPage from '@/pages/NotFoundPage'
import TicketCreatePage from '@/pages/TicketCreatePage'
import TicketDetailsPage from '@/pages/TicketDetailsPage'
import TicketEditPage from '@/pages/TicketEditPage'
import TicketsPage from '@/pages/TicketsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Every page is rendered inside the layout (sidebar + header) */}
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/new" element={<TicketCreatePage />} />
          <Route path="tickets/:id" element={<TicketDetailsPage />} />
          <Route path="tickets/:id/edit" element={<TicketEditPage />} />
          <Route path="kanban" element={<KanbanPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>

      {/* Success and error notifications (toast.success / toast.error) */}
      <Toaster position="top-right" richColors closeButton />
    </BrowserRouter>
  )
}

export default App
