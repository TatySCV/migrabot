
import AdminLayout from './components/AdminLayout'
import {
  GitBranch,
  CheckCircle2,
  Folder,
  Clock3,
} from 'lucide-react'

const stats = [
  {
    label: 'Flujos creados',
    value: 0,
    icon: GitBranch,
    iconColor: 'text-slate-500',
  },
  {
    label: 'Flujos publicados',
    value: 0,
    icon: CheckCircle2,
    iconColor: 'text-green-600',
  },
  {
    label: 'Categorías',
    value: 0,
    icon: Folder,
    iconColor: 'text-blue-600',
  },
  {
    label: 'Solicitudes pendientes',
    value: 0,
    icon: Clock3,
    iconColor: 'text-orange-600',
  },
]

function AdminPage() {
  return (
    <AdminLayout>
      <section>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary">
            Resumen
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            Bienvenido al panel de administración de Migrabot.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-white p-4 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm sm:text-base text-text-muted">
                    {stat.label}
                  </p>

                  <Icon
                    size={24}
                    strokeWidth={2}
                    className={`shrink-0 ${stat.iconColor}`}
                  />
                </div>

                <p className="mt-4 text-3xl font-bold text-primary">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    </AdminLayout>
  )
}

export default AdminPage
