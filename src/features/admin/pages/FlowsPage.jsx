
import { useState } from 'react'

import AdminLayout from '../components/AdminLayout'
import FlowEditor from '../flows/components/FlowEditor'
import FlowsList from '../flows/components/list/FlowsList'

import {
  getFlows,
  saveFlows,
} from '../flows/services/flowStorage'

const CATEGORIES_STORAGE_KEY = 'migrabot_categories_v1'

const fallbackCategories = [
  {
    id: 'category-documentacion',
    name: 'Documentación',
    active: true,
  },
]

const emptyMetadata = {
  name: '',
  description: '',
  category: '',
}

function getCategories() {
  try {
    const stored = localStorage.getItem(CATEGORIES_STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Error al recuperar categorías:', error)
  }

  return fallbackCategories
}

function FlowsPage() {
  const [flows, setFlows] = useState(() => getFlows())
  const [categories] = useState(() => getCategories())
  const [currentView, setCurrentView] = useState('list')
  const [selectedFlowId, setSelectedFlowId] = useState(null)
  const [metadata, setMetadata] = useState(emptyMetadata)
  const [editorSession, setEditorSession] = useState(0)

  const activeCategories = categories.filter(
    (category) => category.active
  )

  const selectedFlow = flows.find(
    (flow) => flow.id === selectedFlowId
  )

  const handleCreate = () => {
    setSelectedFlowId(null)
    setMetadata(emptyMetadata)
    setEditorSession((current) => current + 1)
    setCurrentView('details')
  }

  const handleEdit = (flow) => {
    setSelectedFlowId(flow.id)

    setMetadata({
      name: flow.name || '',
      description: flow.description || '',
      category: flow.category || '',
    })

    setCurrentView('details')
  }

  const handleViewVersions = (flow) => {
    setSelectedFlowId(flow.id)
    setCurrentView('versions')
  }

  const handleMetadataChange = (event) => {
    const { name, value } = event.target

    setMetadata((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleMetadataSubmit = (event) => {
    event.preventDefault()

    const categoryExists = activeCategories.some(
      (category) => category.name === metadata.category
    )

    if (!categoryExists) {
      window.alert('Selecciona una categoría activa.')
      return
    }

    setCurrentView('editor')
  }

  const handleSaveFlow = ({ nodes, edges }) => {
    const updatedAt = new Date().toISOString().slice(0, 10)

    const updatedFlows = selectedFlow
      ? flows.map((flow) =>
          flow.id === selectedFlow.id
            ? {
                ...flow,
                ...metadata,
                nodes,
                edges,
                updatedAt,
              }
            : flow
        )
      : [
          ...flows,
          {
            id: `flow-${Date.now()}`,
            ...metadata,
            status: 'draft',
            version: 1,
            updatedAt,
            nodes,
            edges,
            versions: [],
          },
        ]

    const saved = saveFlows(updatedFlows)

    if (!saved) {
      window.alert('No fue posible guardar el flujo.')
      return
    }

    setFlows(updatedFlows)
    window.alert('Flujo guardado correctamente.')
    setSelectedFlowId(null)
    setCurrentView('list')
  }

  const handleBackToList = () => {
    setCurrentView('list')
    setSelectedFlowId(null)
    setMetadata(emptyMetadata)
  }

  const handleBackToDetails = () => {
    setCurrentView('details')
  }

  return (
    <AdminLayout>
      <section>
        {currentView === 'list' && (
          <FlowsList
            flows={flows}
            onCreate={handleCreate}
            onEdit={handleEdit}
            onViewVersions={handleViewVersions}
          />
        )}

        {currentView === 'details' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <button
                type="button"
                onClick={handleBackToList}
                className="mb-4 text-sm font-medium text-primary hover:underline"
              >
                ← Volver a los flujos
              </button>

              <h1 className="text-2xl font-bold text-primary">
                {selectedFlow
                  ? 'Editar información del flujo'
                  : 'Crear flujo'}
              </h1>

              <p className="mt-2 text-sm text-text-muted">
                Define la información general del recorrido conversacional.
              </p>
            </div>

            <form
              onSubmit={handleMetadataSubmit}
              className="space-y-5 rounded-xl border border-border bg-white p-6"
            >
              <div>
                <label
                  htmlFor="flow-name"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Nombre del flujo
                </label>

                <input
                  id="flow-name"
                  name="name"
                  type="text"
                  value={metadata.name}
                  onChange={handleMetadataChange}
                  placeholder="Ej. Documentación migratoria"
                  required
                  maxLength={100}
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>

              <div>
                <label
                  htmlFor="flow-description"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Descripción
                </label>

                <textarea
                  id="flow-description"
                  name="description"
                  value={metadata.description}
                  onChange={handleMetadataChange}
                  placeholder="Describe brevemente qué orientación entregará este flujo."
                  required
                  maxLength={300}
                  rows={4}
                  className="w-full resize-y rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>

              <div>
                <label
                  htmlFor="flow-category"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Categoría
                </label>

                <select
                  id="flow-category"
                  name="category"
                  value={metadata.category}
                  onChange={handleMetadataChange}
                  required
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  <option value="" disabled>
                    Selecciona una categoría
                  </option>

                  {activeCategories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}

                  {selectedFlow &&
                    metadata.category &&
                    !activeCategories.some(
                      (category) => category.name === metadata.category
                    ) && (
                      <option value={metadata.category}>
                        {metadata.category} (inactiva)
                      </option>
                    )}
                </select>

                {activeCategories.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No hay categorías activas. Crea o activa una categoría
                    antes de continuar.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleBackToList}
                  className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text transition hover:bg-background"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={activeCategories.length === 0}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continuar al editor
                </button>
              </div>
            </form>
          </div>
        )}

        {currentView === 'editor' && (
          <>
            <div className="mb-6">
              <button
                type="button"
                onClick={handleBackToDetails}
                className="mb-4 text-sm font-medium text-primary hover:underline"
              >
                ← Volver a los datos del flujo
              </button>

              <h1 className="text-2xl font-bold text-primary">
                Editor de flujo
              </h1>

              <p className="mt-2 text-sm text-text-muted">
                {metadata.name} — {metadata.category}
              </p>
            </div>

            <FlowEditor
              key={selectedFlow?.id || `new-flow-${editorSession}`}
              initialNodes={selectedFlow?.nodes}
              initialEdges={selectedFlow?.edges}
              onSave={handleSaveFlow}
            />
          </>
        )}

        {currentView === 'versions' && selectedFlow && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={handleBackToList}
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Volver a los flujos
            </button>

            <div>
              <h1 className="text-2xl font-bold text-primary">
                Versiones del flujo
              </h1>

              <p className="mt-2 text-sm text-text-muted">
                Historial de versiones de {selectedFlow.name}.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-white p-6">
              <p className="font-semibold text-primary">
                Versión actual: v{selectedFlow.version}
              </p>

              <p className="mt-2 text-sm text-text-muted">
                {selectedFlow.status === 'published'
                  ? 'Esta versión está publicada.'
                  : 'Esta versión todavía es un borrador.'}
              </p>

              <p className="mt-4 text-xs text-text-muted">
                El historial completo de versiones estará disponible cuando
                implementemos el sistema de versionado.
              </p>
            </div>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}

export default FlowsPage
