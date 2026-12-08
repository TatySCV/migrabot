
import AdminLayout from './components/AdminLayout'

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

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-border bg-white p-6">
            <p className="text-sm text-text-muted">
              Flujos creados
            </p>
            <p className="mt-3 text-3xl font-bold text-primary">
              0
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-6">
            <p className="text-sm text-text-muted">
              Flujos publicados
            </p>
            <p className="mt-3 text-3xl font-bold text-primary">
              0
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-6">
            <p className="text-sm text-text-muted">
              Categorías
            </p>
            <p className="mt-3 text-3xl font-bold text-primary">
              0
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-6">
            <p className="text-sm text-text-muted">
              Solicitudes pendientes
            </p>
            <p className="mt-3 text-3xl font-bold text-primary">
              0
            </p>
          </div>
        </div>
      </section>
    </AdminLayout>
  )
}

export default AdminPage
