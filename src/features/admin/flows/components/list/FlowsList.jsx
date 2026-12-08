
import {
  Pencil,
  History,
  Plus,
  Trash2,
  Globe,
  EyeOff,
} from 'lucide-react'

function FlowsList({
  flows,
  onCreate,
  onEdit,
  onViewVersions,
  onDelete,
  onTogglePublish,
  categories,
}) {
  const getCategoryName = (flow) => {
    const category = categories.find(
      (item) => item.id === flow.categoryId
    )

    return category?.name || flow.category || 'Sin categoría'
  }

  const getStatus = (flow) => {
    const published = flow.status === 'published'

    return {
      label: published ? 'Publicado' : 'Borrador',
      className: published
        ? 'bg-green-100 text-green-700'
        : 'bg-amber-100 text-amber-700',
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-primary-light sm:w-auto"
        >
          <Plus size={18} />
          Crear flujo
        </button>
      </div>

      {/* Vista móvil */}
      <div className="grid gap-3 lg:hidden">
        {flows.map((flow) => {
          const status = getStatus(flow)
          const published = flow.status === 'published'

          return (
            <article
              key={flow.id}
              className="min-w-0 rounded-xl border border-border bg-white p-4 shadow-sm"
            >
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-semibold text-primary">
                    {flow.name}
                  </h3>

                  <p className="mt-1 break-words text-sm leading-relaxed text-text-muted">
                    {flow.description}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
                <div className="min-w-0">
                  <p className="text-xs text-text-muted">Categoría</p>
                  <p className="mt-1 break-words text-sm font-medium text-text">
                    {getCategoryName(flow)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-muted">Versión</p>
                  <p className="mt-1 text-sm font-medium text-text">
                    v{flow.version}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs text-text-muted">
                    Última modificación
                  </p>
                  <p className="mt-1 text-sm text-text">
                    {flow.updatedAt || 'Sin registro'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => onTogglePublish(flow)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    published
                      ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                      : 'border-green-200 text-green-700 hover:bg-green-50'
                  }`}
                >
                  {published ? <EyeOff size={16} /> : <Globe size={16} />}
                  {published ? 'Retirar' : 'Publicar'}
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(flow)}
                  aria-label={`Editar ${flow.name}`}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-primary transition hover:bg-blue-50"
                >
                  <Pencil size={16} />
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => onViewVersions(flow)}
                  aria-label={`Ver versiones de ${flow.name}`}
                  className="rounded-lg border border-border p-2.5 text-text-muted transition hover:bg-purple-50 hover:text-purple-700"
                  title="Ver versiones"
                >
                  <History size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(flow)}
                  aria-label={`Eliminar ${flow.name}`}
                  className="rounded-lg border border-border p-2.5 text-text-muted transition hover:bg-red-50 hover:text-red-600"
                  title="Eliminar flujo"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          )
        })}

        {flows.length === 0 && (
          <div className="rounded-xl border border-border bg-white px-5 py-12 text-center text-sm text-text-muted">
            Todavía no hay flujos creados.
          </div>
        )}
      </div>

      {/* Vista escritorio */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b border-border bg-background text-text-muted">
              <tr>
                <th className="px-5 py-4 font-medium">Nombre del flujo</th>
                <th className="px-5 py-4 font-medium">Categoría</th>
                <th className="px-5 py-4 font-medium">Estado</th>
                <th className="px-5 py-4 font-medium">Versión</th>
                <th className="px-5 py-4 font-medium">
                  Última modificación
                </th>
                <th className="px-5 py-4 text-right font-medium">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {flows.map((flow) => {
                const status = getStatus(flow)
                const published = flow.status === 'published'

                return (
                  <tr
                    key={flow.id}
                    className="transition hover:bg-background/60"
                  >
                    <td className="max-w-xs px-5 py-4">
                      <p className="break-words font-semibold text-primary">
                        {flow.name}
                      </p>

                      <p className="mt-1 break-words text-xs text-text-muted">
                        {flow.description}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-text">
                      {getCategoryName(flow)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-text">
                      v{flow.version}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-text-muted">
                      {flow.updatedAt || 'Sin registro'}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onTogglePublish(flow)}
                          title={published ? 'Retirar publicación' : 'Publicar flujo'}
                          aria-label={
                            published
                              ? `Retirar publicación de ${flow.name}`
                              : `Publicar ${flow.name}`
                          }
                          className={`rounded-lg p-2 transition ${
                            published
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-green-700 hover:bg-green-50'
                          }`}
                        >
                          {published ? (
                            <EyeOff size={17} />
                          ) : (
                            <Globe size={17} />
                          )}
                        </button>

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
                )
              })}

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
