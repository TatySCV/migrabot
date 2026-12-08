
import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Workflow,
  FolderTree,
  Inbox,
  ExternalLink,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'

const navigation = [
  {
    name: 'Resumen',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
    allowedRoles: ['super_admin', 'editor', 'support'],
  },
  {
    name: 'Flujos',
    path: '/admin/flows',
    icon: Workflow,
    allowedRoles: ['super_admin'],
  },
  {
    name: 'Categorías',
    path: '/admin/categories',
    icon: FolderTree,
    allowedRoles: ['super_admin'],
  },
  {
    name: 'Solicitudes de atención',
    path: '/admin/support',
    icon: Inbox,
    allowedRoles: ['super_admin', 'editor', 'support'],
  },
]

function AdminSidebar({ isMobileOpen, onClose }) {
  const { role } = useAuth()

  const visibleNavigation = navigation.filter((item) =>
    item.allowedRoles.includes(role)
  )

  return (
    <>
      {/* Fondo del menú móvil */}
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-border bg-white
          transition-transform duration-300 ease-in-out
          lg:z-40 lg:w-64 lg:max-w-none lg:translate-x-0
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >

        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between gap-3 border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-secondary">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-primary">
                Migrabot
              </h1>
              <p className="text-xs text-text-muted">
                Administración
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-slate-100 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
            Gestión
          </p>

          {visibleNavigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-text hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        {/* Volver al sitio público */}
        <div className="shrink-0 border-t border-border p-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-text-muted transition-colors hover:bg-slate-100 hover:text-primary"
          >
            <ExternalLink size={18} />
            Volver al sitio público
          </Link>
        </div>

      </aside>
    </>
  )
}

export default AdminSidebar
