
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import HomePage from './features/home/HomePage'
import AdminPage from './features/admin/AdminPage'
import FlowsPage from './features/admin/pages/FlowsPage'
import CategoriesPage from './features/admin/pages/Categories'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/admin" element={<AdminPage />} />

        <Route path="/admin/flows" element={<FlowsPage />} />

        <Route path="/admin/categories" element={<CategoriesPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
