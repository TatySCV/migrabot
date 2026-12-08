
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, UserCircle, LogOut } from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'

function AdminHeader() {
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuth()

  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setLoggingOut(true)
    setError('')

    try {
      const result = await signOut()

      if (!result.success) {
        setError('No fue posible cerrar la sesión. Inténtalo nuevamente.')
        setLoggingOut(false)
        return
      }

      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Error al cerrar sesión:', err)
      setError('Ocurrió un error al cerrar la sesión.')
      setLoggingOut(false)
    }
  }

  const displayName =
    profile?.full_name ||
    user?.email ||
    'Administrador'

  const displayRole = {
    super_admin: 'Superadministrador',
    editor: 'Editor',
    support: 'Soporte',
  }[profile?.role] || 'Administrador'

  return (
    <header className="flex min-h-20 items-center justify-between border-b border-border bg-white px-6 py-3 lg:px-8">
      <div>
        <h2 className="text-lg font-semibold text-primary">
          Administración
        </h2>

        <p className="text-sm text-text-muted">
          Gestión de contenidos de Migrabot
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="rounded-full p-2 text-text-muted transition-colors hover:bg-slate-100"
          aria-label="Notificaciones"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-3 border-l border-border pl-4">
          <UserCircle
            size={32}
            className="shrink-0 text-primary"
          />

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-40 truncate text-sm font-semibold text-primary">
              {displayName}
            </p>

            <p className="text-xs text-text-muted">
              {displayRole}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={loggingOut}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loggingOut ? (
              <span className="text-xs">...</span>
            ) : (
              <LogOut size={19} />
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="fixed right-6 top-24 z-50 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm"
        >
          {error}
        </div>
      )}
    </header>
  )
}

export default AdminHeader
