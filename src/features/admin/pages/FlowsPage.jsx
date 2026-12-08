
import { useState } from 'react'

import AdminLayout from '../components/AdminLayout'
import FlowEditor from '../flows/components/FlowEditor'
import FlowsList from '../flows/components/list/FlowsList'

import {
  getFlows,
  saveFlows,
} from '../flows/services/flowStorage'

function FlowsPage() {
  const [flows, setFlows] = useState(() => getFlows())
  const [currentView, setCurrentView] = useState('list')
  const [selectedFlowId, setSelectedFlowId] = useState(null)

  const selectedFlow = flows.find(
    (flow) => flow.id === selectedFlowId
  )

  const handleCreate = () => {
    setSelectedFlowId(null)
    setCurrentView('editor')
  }

  const handleEdit = (flow) => {
    setSelectedFlowId(flow.id)
    setCurrentView('editor')
  }

  const handleViewVersions = (flow) => {
    setSelectedFlowId(flow.id)
    setCurrentView('versions')
  }

  const handleSaveFlow = ({ nodes, edges }) => {
    const updatedFlows = selectedFlow
      ? flows.map((flow) =>
          flow.id === selectedFlow.id
            ? {
                ...flow,
                nodes,
                edges,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : flow
        )
      : [
          ...flows,
          {
            id: `flow-${Date.now()}`,
            name: 'Nuevo flujo',
            description: 'Nuevo recorrido conversacional.',
            category: 'Sin categoría',
            status: 'draft',
            version: 1,
            updatedAt: new Date().toISOString().slice(0, 10),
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

    if (!selectedFlow) {
      setSelectedFlowId(updatedFlows[updatedFlows.length - 1].id)
    }

    window.alert('Flujo guardado correctamente.')
    setCurrentView('list')
  }

  const handleBack = () => {
    setCurrentView('list')
    setSelectedFlowId(null)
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

        {currentView === 'editor' && (
          <>
            <div className="mb-6">
              <button
                type="button"
                onClick={handleBack}
                className="mb-4 text-sm font-medium text-primary hover:underline"
              >
                ← Volver a los flujos
              </button>

              <h1 className="text-2xl font-bold text-primary">
                {selectedFlow ? 'Editar flujo' : 'Crear flujo'}
              </h1>

              <p className="mt-2 text-sm text-text-muted">
                Diseña y conecta los recorridos conversacionales de Migrabot.
              </p>
            </div>

            <FlowEditor
              key={selectedFlow?.id || 'new-flow'}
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
              onClick={handleBack}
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
