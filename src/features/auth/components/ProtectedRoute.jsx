
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, allowedRoles }) {
  const navigate = useNavigate()

  const {
    isAuthenticated,
    isAdmin,
    role,
    loading,
    signOut,
  } = useAuth()

  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setLoggingOut(true)
    setError('')

    const result = await signOut()

    if (!result.success) {
      setError('No fue posible cerrar la sesión. Inténtalo nuevamente.')
      setLoggingOut(false)
      return
    }

    navigate('/login', { replace: true })
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-text-muted">
          Verificando credenciales y permisos...
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <section className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={32} />
          </div>

          <h1 className="mt-5 text-xl font-bold text-primary">
            Acceso no autorizado
          </h1>

          <p className="mt-3 text-sm text-text-muted">
            Tu cuenta no tiene un perfil administrativo activo.
            Si consideras que se trata de un error, contacta al
            administrador del sistema.
          </p>

          {error && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            disabled={loggingOut}
            className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
          </button>
        </section>
      </main>
    )
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <section className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <ShieldCheck size={32} />
          </div>

          <h1 className="mt-5 text-xl font-bold text-primary">
            Permisos insuficientes
          </h1>

          <p className="mt-3 text-sm text-text-muted">
            Tu perfil no tiene los permisos necesarios para acceder
            a esta sección.
          </p>

          <button
            type="button"
            onClick={() => navigate('/admin', { replace: true })}
            className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-light"
          >
            Volver al panel
          </button>
        </section>
      </main>
    )
  }

  return children
}

export default ProtectedRoute
