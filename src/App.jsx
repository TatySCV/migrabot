import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './features/auth/context/AuthContext'
import ProtectedRoute from './features/auth/components/ProtectedRoute'

import HomePage from './features/home/HomePage'
import LoginPage from './features/auth/pages/LoginPage'
import UpdatePasswordPage from './features/auth/pages/UpdatePasswordPage'
import OrientationPage from './features/orientation/pages/OrientationPage'

import AdminPage from './features/admin/AdminPage'
import FlowsPage from './features/admin/pages/FlowsPage'
import CategoriesPage from './features/admin/pages/Categories'
import SupportPage from './features/admin/pages/SupportPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* Acceso público */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/update-password"
            element={<UpdatePasswordPage />}
          />

          {/* Orientaciones públicas */}
          <Route
            path="/orientacion/:flowId"
            element={<OrientationPage />}
          />

          {/* Resumen: todos los roles */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute
                allowedRoles={['super_admin', 'editor', 'support']}
              >
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* Categorías: solo superadministrador */}
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />

          {/* Flujos: solo superadministrador */}
          <Route
            path="/admin/flows"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <FlowsPage />
              </ProtectedRoute>
            }
          />

          {/* Solicitudes: todos los roles */}
          <Route
            path="/admin/support"
            element={
              <ProtectedRoute
                allowedRoles={['super_admin', 'editor', 'support']}
              >
                <SupportPage />
              </ProtectedRoute>
            }
          />

          {/* Rutas desconocidas */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App