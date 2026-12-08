
import { Bell, UserCircle } from 'lucide-react'

function AdminHeader() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-border bg-white px-6 lg:px-8">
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

        <div className="flex items-center gap-2 border-l border-border pl-4">
          <UserCircle size={30} className="text-primary" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-primary">
              Administrador
            </p>
            <p className="text-xs text-text-muted">
              Acceso administrativo
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
