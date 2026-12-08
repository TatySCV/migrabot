
import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Workflow,
  FolderTree,
  BookOpen,
  Inbox,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react'

const navigation = [
  {
    name: 'Resumen',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: 'Flujos',
    path: '/admin/flows',
    icon: Workflow,
  },
  {
    name: 'Categorías',
    path: '/admin/categories',
    icon: FolderTree,
  },
  {
    name: 'Fuentes oficiales',
    path: '/admin/sources',
    icon: BookOpen,
  },
  {
    name: 'Solicitudes de atención',
    path: '/admin/support',
    icon: Inbox,
  },
]

function AdminSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-white lg:flex">

      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-border px-6">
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

      {/* Navegación */}
      <nav className="flex-1 space-y-1 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
          Gestión
        </p>

        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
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
      <div className="border-t border-border p-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-text-muted transition-colors hover:bg-slate-100 hover:text-primary"
        >
          <ExternalLink size={18} />
          Volver al sitio público
        </Link>
      </div>

    </aside>
  )
}

export default AdminSidebar
