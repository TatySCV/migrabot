
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, UserCircle, LogOut, Menu } from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'

function AdminHeader({ onMenuClick }) {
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
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 sm:px-6 lg:px-8">

      {/* Información y menú móvil */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menú de navegación"
          className="shrink-0 rounded-lg p-2 text-primary transition-colors hover:bg-slate-100 lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div className="min-w-0">
          <h2 className="text-base font-semibold text-primary sm:text-lg">
            Administración
          </h2>

          <p className="hidden text-sm text-text-muted sm:block">
            Gestión de contenidos de Migrabot
          </p>
        </div>
      </div>

      {/* Acciones y perfil */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          className="rounded-full p-2 text-text-muted transition-colors hover:bg-slate-100"
          aria-label="Notificaciones"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 border-l border-border pl-3 sm:gap-3 sm:pl-4">
          <UserCircle
            size={29}
            className="shrink-0 text-primary sm:size-8"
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

      {/* Mensaje de error */}
      {error && (
        <div
          role="alert"
          className="fixed left-4 right-4 top-24 z-50 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm sm:left-auto sm:right-6 sm:max-w-sm"
        >
          {error}
        </div>
      )}
    </header>
  )
}

export default AdminHeader
