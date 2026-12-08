
import { useCallback, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import {
  Copy,
  Trash2,
  X,
  Settings2,
  AlertCircle,
} from 'lucide-react'

import FlowToolbar from './FlowToolbar'
import { initialNodes, initialEdges } from '../data/initialFlow'

function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNodeId, setSelectedNodeId] = useState(null)

  const selectedNode = nodes.find(
    (node) => node.id === selectedNodeId
  )

  const onConnect = useCallback(
    (connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: '#1e3a8a', strokeWidth: 2 },
          },
          currentEdges
        )
      )
    },
    [setEdges]
  )

  const onAddNode = useCallback(
    (type) => {
      const nodeLabels = {
        start: 'Inicio de conversación',
        question: 'Nueva pregunta',
        answer: 'Nueva respuesta',
        condition: 'Nueva condición',
      }

      const nodeTypes = {
        start: 'input',
        question: 'default',
        answer: 'output',
        condition: 'default',
      }

      const newNode = {
        id: `${type}-${Date.now()}`,
        type: nodeTypes[type],
        position: {
          x: 150 + (nodes.length % 3) * 80,
          y: 100 + nodes.length * 70,
        },
        data: {
          label: nodeLabels[type],
          content: '',
          alternatives: type === 'question' ? ['Nueva alternativa'] : [],
        },
      }

      setNodes((currentNodes) => [...currentNodes, newNode])
      setSelectedNodeId(newNode.id)
    },
    [nodes.length, setNodes]
  )

  const onNodeClick = useCallback((_, node) => {
    setSelectedNodeId(node.id)
  }, [])

  const updateNodeData = (field, value) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === selectedNodeId
          ? {
              ...node,
              data: {
                ...node.data,
                [field]: value,
              },
            }
          : node
      )
    )
  }

  const deleteSelectedNode = () => {
    if (!selectedNode || selectedNode.id === 'start-1') return

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNodeId)
    )

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId &&
          edge.target !== selectedNodeId
      )
    )

    setSelectedNodeId(null)
  }

  const duplicateSelectedNode = () => {
    if (!selectedNode) return

    const duplicatedNode = {
      ...selectedNode,
      id: `${selectedNode.type}-${Date.now()}`,
      position: {
        x: selectedNode.position.x + 60,
        y: selectedNode.position.y + 60,
      },
      selected: false,
      data: {
        ...selectedNode.data,
        alternatives: [...(selectedNode.data.alternatives || [])],
      },
    }

    setNodes((currentNodes) => [
      ...currentNodes,
      duplicatedNode,
    ])

    setSelectedNodeId(duplicatedNode.id)
  }

  const updateAlternative = (index, value) => {
    const alternatives = [
      ...(selectedNode.data.alternatives || []),
    ]

    alternatives[index] = value

    updateNodeData('alternatives', alternatives)
  }

  const addAlternative = () => {
    const alternatives = [
      ...(selectedNode.data.alternatives || []),
      'Nueva alternativa',
    ]

    updateNodeData('alternatives', alternatives)
  }

  const removeAlternative = (index) => {
    const alternatives = selectedNode.data.alternatives.filter(
      (_, currentIndex) => currentIndex !== index
    )

    updateNodeData('alternatives', alternatives)
  }

  return (
    <div className="flex h-[calc(100vh-80px)] min-h-[600px] overflow-hidden rounded-xl border border-border bg-white">

      <FlowToolbar onAddNode={onAddNode} />

      {/* Lienzo */}
      <div className="relative min-w-0 flex-1 bg-slate-50">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={() => setSelectedNodeId(null)}
          fitView
          deleteKeyCode={null}
          defaultEdgeOptions={{
            animated: true,
            style: {
              stroke: '#1e3a8a',
              strokeWidth: 2,
            },
          }}
        >
          <Background color="#cbd5e1" gap={20} />
          <Controls />

          <MiniMap
            nodeStrokeWidth={3}
            zoomable
            pannable
          />
        </ReactFlow>
      </div>

      {/* Panel de propiedades */}
      {selectedNode && (
        <aside className="flex w-80 shrink-0 flex-col border-l border-border bg-white">

          <div className="flex items-center justify-between border-b border-border p-5">
            <div className="flex items-center gap-2">
              <Settings2 size={20} className="text-primary" />

              <h2 className="font-semibold text-primary">
                Propiedades
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="rounded-lg p-2 text-text-muted hover:bg-slate-100"
              aria-label="Cerrar propiedades"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Tipo de nodo
              </p>

              <p className="mt-2 text-sm font-medium capitalize text-primary">
                {selectedNode.id === 'start-1'
                  ? 'Inicio'
                  : selectedNode.data.alternatives
                    ? 'Pregunta'
                    : selectedNode.type === 'output'
                      ? 'Respuesta'
                      : 'Elemento del flujo'}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-primary">
                Nombre del nodo
              </label>

              <input
                type="text"
                value={selectedNode.data.label || ''}
                onChange={(event) =>
                  updateNodeData('label', event.target.value)
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-primary">
                Contenido
              </label>

              <textarea
                rows={4}
                value={selectedNode.data.content || ''}
                onChange={(event) =>
                  updateNodeData('content', event.target.value)
                }
                placeholder="Escribe el contenido del nodo..."
                className="w-full resize-none rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>

            {selectedNode.data.alternatives && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-primary">
                    Alternativas
                  </label>

                  <button
                    type="button"
                    onClick={addAlternative}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    + Agregar
                  </button>
                </div>

                <div className="space-y-2">
                  {selectedNode.data.alternatives.map(
                    (alternative, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={alternative}
                          onChange={(event) =>
                            updateAlternative(index, event.target.value)
                          }
                          className="min-w-0 flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                        />

                        <button
                          type="button"
                          onClick={() => removeAlternative(index)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Eliminar alternativa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {selectedNode.id === 'start-1' && (
              <div className="flex gap-2 rounded-lg bg-amber-50 p-3 text-amber-800">
                <AlertCircle size={18} className="shrink-0" />

                <p className="text-xs leading-relaxed">
                  El nodo inicial está protegido y no puede eliminarse.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-border p-4">
            <button
              type="button"
              onClick={duplicateSelectedNode}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary hover:bg-slate-50"
            >
              <Copy size={17} />
              Duplicar nodo
            </button>

            <button
              type="button"
              onClick={deleteSelectedNode}
              disabled={selectedNode.id === 'start-1'}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} />
              Eliminar nodo
            </button>
          </div>
        </aside>
      )}
    </div>
  )
}

export default FlowEditor
