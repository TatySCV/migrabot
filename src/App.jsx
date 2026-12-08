
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './features/auth/context/AuthContext'
import ProtectedRoute from './features/auth/components/ProtectedRoute'

import HomePage from './features/home/HomePage'
import LoginPage from './features/auth/pages/LoginPage'
import UpdatePasswordPage from './features/auth/pages/UpdatePasswordPage'

import AdminPage from './features/admin/AdminPage'
import FlowsPage from './features/admin/pages/FlowsPage'
import CategoriesPage from './features/admin/pages/Categories'
import SupportPage from './features/admin/pages/SupportPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/update-password"
            element={<UpdatePasswordPage />}
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/flows"
            element={
              <ProtectedRoute>
                <FlowsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/support"
            element={
              <ProtectedRoute>
                <SupportPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
