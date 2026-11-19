import { useEffect, useState } from 'react'
import api from '@/services/api'

function App() {
  const [status, setStatus] = useState('Checking API...')

  useEffect(() => {
    api
      .get<{ status: string }>('/health')
      .then((response) => setStatus(`API status: ${response.data.status}`))
      .catch(() => setStatus('API is not reachable'))
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Helpdesk</h1>
        <p className="mt-2 text-slate-600">{status}</p>
      </div>
    </main>
  )
}

export default App
