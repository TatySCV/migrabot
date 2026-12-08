
import AdminLayout from '../components/AdminLayout'
import FlowEditor from '../flows/components/FlowEditor'

function FlowsPage() {
  return (
    <AdminLayout>
      <section>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-primary">
            Editor de flujos
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            Diseña y conecta los recorridos conversacionales de Migrabot.
          </p>
        </div>

        <FlowEditor />
      </section>
    </AdminLayout>
  )
}

export default FlowsPage
