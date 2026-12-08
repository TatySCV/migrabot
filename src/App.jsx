
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import HomePage from './features/home/HomePage'
import AdminPage from './features/admin/AdminPage'
import FlowsPage from './features/admin/pages/FlowsPage'
import CategoriesPage from './features/admin/pages/Categories'
import SupportPage from './features/admin/pages/SupportPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/admin" element={<AdminPage />} />

        <Route path="/admin/flows" element={<FlowsPage />} />

        <Route path="/admin/categories" element={<CategoriesPage />} />

        <Route path="/admin/support" element={<SupportPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
