
import { Navigate } from 'react-router-dom'
import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, allowedRoles }) {
  const {
    isAuthenticated,
    isAdmin,
    role,
    loading,
    signOut,
  } = useAuth()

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

          <button
            type="button"
            onClick={signOut}
            className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-light"
          >
            Cerrar sesión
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
            onClick={() => window.history.back()}
            className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-light"
          >
            Volver
          </button>
        </section>
      </main>
    )
  }

  return children
}

export default ProtectedRoute
