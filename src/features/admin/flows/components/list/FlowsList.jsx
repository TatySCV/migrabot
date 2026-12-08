
import { Pencil, History, Plus, Trash2 } from 'lucide-react'

function FlowsList({
  flows,
  onCreate,
  onEdit,
  onViewVersions,
  onDelete,
  categories,
}) {
  const getCategoryName = (flow) => {
    const category = categories.find(
      (item) => item.id === flow.categoryId
    )

    return category?.name || flow.category || 'Sin categoría'
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-primary">
            Flujos conversacionales
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Administra los recorridos de orientación de Migrabot.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light"
        >
          <Plus size={18} />
          Crear flujo
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="border-b border-border bg-background text-text-muted">
              <tr>
                <th className="px-5 py-4 font-medium">Nombre del flujo</th>
                <th className="px-5 py-4 font-medium">Categoría</th>
                <th className="px-5 py-4 font-medium">Estado</th>
                <th className="px-5 py-4 font-medium">Versión</th>
                <th className="px-5 py-4 font-medium">Última modificación</th>
                <th className="px-5 py-4 text-right font-medium">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {flows.map((flow) => (
                <tr
                  key={flow.id}
                  className="transition hover:bg-background/60"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-primary">
                      {flow.name}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      {flow.description}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-text">
                    {getCategoryName(flow)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        flow.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {flow.status === 'published'
                        ? 'Publicado'
                        : 'Borrador'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-text">
                    v{flow.version}
                  </td>

                  <td className="px-5 py-4 text-text-muted">
                    {flow.updatedAt}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(flow)}
                        title="Editar flujo"
                        aria-label={`Editar ${flow.name}`}
                        className="rounded-lg p-2 text-text-muted transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onViewVersions(flow)}
                        title="Ver versiones"
                        aria-label={`Ver versiones de ${flow.name}`}
                        className="rounded-lg p-2 text-text-muted transition hover:bg-purple-50 hover:text-purple-700"
                      >
                        <History size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(flow)}
                        title="Eliminar flujo"
                        aria-label={`Eliminar ${flow.name}`}
                        className="rounded-lg p-2 text-text-muted transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {flows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-text-muted"
                  >
                    Todavía no hay flujos creados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default FlowsList
