
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import HomePage from './features/home/HomePage'
import AdminPage from './features/admin/AdminPage'
import FlowsPage from './features/admin/pages/FlowsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Sitio público */}
        <Route path="/" element={<HomePage />} />

        {/* Panel administrativo */}
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/flows" element={<FlowsPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
