
import { useCallback, useMemo, useState } from 'react'

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import {
  Copy,
  Trash2,
  X,
  Settings2,
  AlertCircle,
  ClipboardCheck,
  Save,
} from 'lucide-react'

import FlowToolbar from './FlowToolbar'
import FlowValidationPanel from './FlowValidationPanel'

import {
  initialNodes as defaultNodes,
  initialEdges as defaultEdges,
} from '../data/initialFlow'

import { validateFlow } from '../utils/validateFlow'

import StartNode from './nodes/StartNode'
import QuestionNode from './nodes/QuestionNode'
import AnswerNode from './nodes/AnswerNode'
import ConditionNode from './nodes/ConditionNode'

const nodeTypes = {
  start: StartNode,
  question: QuestionNode,
  answer: AnswerNode,
  condition: ConditionNode,
}

function prepareNodes(sourceNodes) {
  return sourceNodes.map((node) => {
    const legacyTypes = {
      input: 'start',
      output: 'answer',
    }

    const typeById = {
      'start-1': 'start',
      'question-1': 'question',
      'answer-1': 'answer',
      'condition-1': 'condition',
    }

    return {
      ...node,
      type: legacyTypes[node.type] || typeById[node.id] || node.type,
      data: {
        ...node.data,
        content: node.data.content || '',

        ...(node.id === 'question-1' && {
          alternatives: (node.data.alternatives || []).map(
            (alternative, index) =>
              typeof alternative === 'string'
                ? {
                    id: `alternative-${index}`,
                    label: alternative,
                  }
                : alternative
          ),
        }),

        ...(node.id === 'condition-1' && {
          conditions: node.data.conditions || [
            { id: 'condition-yes', label: 'Sí' },
            { id: 'condition-no', label: 'No' },
          ],
        }),
      },
    }
  })
}

function prepareEdges(sourceEdges) {
  return sourceEdges.map((edge) => ({
    ...edge,

    ...(edge.id === 'edge-question-answer' && {
      sourceHandle: 'alternative-0',
    }),

    ...(edge.id === 'edge-question-condition' && {
      sourceHandle: 'alternative-1',
    }),
  }))
}

function FlowEditorContent({
  initialNodes: flowNodes,
  initialEdges: flowEdges,
  onSave,
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    prepareNodes(flowNodes || defaultNodes)
  )

  const [edges, setEdges, onEdgesChange] = useEdgesState(
    prepareEdges(flowEdges || defaultEdges)
  )

  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState(null)
  const [showValidation, setShowValidation] = useState(false)

  const { fitView } = useReactFlow()

  const selectedNode = nodes.find(
    (node) => node.id === selectedNodeId
  )

  const validation = useMemo(
    () => validateFlow(nodes, edges),
    [nodes, edges]
  )

  const onConnect = useCallback(
    (connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            id: `edge-${Date.now()}`,
            animated: true,
            style: {
              stroke: '#1e3a8a',
              strokeWidth: 2,
            },
          },
          currentEdges
        )
      )
    },
    [setEdges]
  )

  const onAddNode = useCallback(
    (type) => {
      const labels = {
        start: 'Inicio de conversación',
        question: 'Nueva pregunta',
        answer: 'Nueva respuesta',
        condition: 'Nueva condición',
      }

      const timestamp = Date.now()

      const newNode = {
        id: `${type}-${timestamp}`,
        type,
        position: {
          x: 150 + (nodes.length % 3) * 80,
          y: 100 + nodes.length * 70,
        },
        data: {
          label: labels[type],
          content: '',

          ...(type === 'question' && {
            alternatives: [
              {
                id: `alternative-${timestamp}`,
                label: 'Nueva alternativa',
              },
            ],
          }),

          ...(type === 'condition' && {
            conditions: [
              { id: `condition-yes-${timestamp}`, label: 'Sí' },
              { id: `condition-no-${timestamp}`, label: 'No' },
            ],
          }),
        },
      }

      setNodes((currentNodes) => [...currentNodes, newNode])
      setSelectedNodeId(newNode.id)
      setSelectedEdgeId(null)
    },
    [nodes.length, setNodes]
  )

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
    if (!selectedNode || selectedNode.type === 'start') return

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
    if (!selectedNode || selectedNode.type === 'start') return

    const timestamp = Date.now()
    const newId = `${selectedNode.type}-${timestamp}`

    const duplicatedNode = {
      ...selectedNode,
      id: newId,
      position: {
        x: selectedNode.position.x + 60,
        y: selectedNode.position.y + 60,
      },
      selected: false,
      data: {
        ...selectedNode.data,

        alternatives: selectedNode.data.alternatives?.map(
          (alternative, index) => ({
            ...alternative,
            id: `alternative-${timestamp}-${index}`,
          })
        ),

        conditions: selectedNode.data.conditions?.map(
          (condition, index) => ({
            ...condition,
            id: `condition-${timestamp}-${index}`,
          })
        ),
      },
    }

    setNodes((currentNodes) => [...currentNodes, duplicatedNode])
    setSelectedNodeId(newId)
    setSelectedEdgeId(null)
  }

  const updateAlternative = (id, value) => {
    const alternatives = selectedNode.data.alternatives.map(
      (alternative) =>
        alternative.id === id
          ? { ...alternative, label: value }
          : alternative
    )

    updateNodeData('alternatives', alternatives)
  }

  const addAlternative = () => {
    const newAlternative = {
      id: `alternative-${Date.now()}`,
      label: 'Nueva alternativa',
    }

    updateNodeData('alternatives', [
      ...(selectedNode.data.alternatives || []),
      newAlternative,
    ])
  }

  const removeAlternative = (id) => {
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId ||
          edge.sourceHandle !== id
      )
    )

    updateNodeData(
      'alternatives',
      selectedNode.data.alternatives.filter(
        (alternative) => alternative.id !== id
      )
    )
  }

  const updateCondition = (id, value) => {
    const conditions = selectedNode.data.conditions.map(
      (condition) =>
        condition.id === id
          ? { ...condition, label: value }
          : condition
    )

    updateNodeData('conditions', conditions)
  }

  const addCondition = () => {
    const newCondition = {
      id: `condition-${Date.now()}`,
      label: 'Nueva condición',
    }

    updateNodeData('conditions', [
      ...(selectedNode.data.conditions || []),
      newCondition,
    ])
  }

  const removeCondition = (id) => {
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId ||
          edge.sourceHandle !== id
      )
    )

    updateNodeData(
      'conditions',
      selectedNode.data.conditions.filter(
        (condition) => condition.id !== id
      )
    )
  }

  const deleteSelectedEdge = () => {
    if (!selectedEdgeId) return

    setEdges((currentEdges) =>
      currentEdges.filter((edge) => edge.id !== selectedEdgeId)
    )

    setSelectedEdgeId(null)
  }

  const handleSelectValidationNode = (nodeId) => {
    const node = nodes.find((item) => item.id === nodeId)

    if (!node) return

    setSelectedNodeId(nodeId)
    setSelectedEdgeId(null)
    setShowValidation(false)

    requestAnimationFrame(() => {
      fitView({
        nodes: [{ id: nodeId }],
        duration: 700,
        padding: 0.6,
        maxZoom: 1.2,
      })
    })
  }

  const handleSave = () => {
    if (!onSave) return

    onSave({
      nodes,
      edges,
    })
  }

  const isStartNode = selectedNode?.type === 'start'

  return (
    <div className="relative flex h-[calc(100dvh-180px)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-border bg-white lg:h-[calc(100vh-80px)] lg:min-h-[600px] lg:flex-row">

      <FlowToolbar onAddNode={onAddNode} />

      <div className="relative min-h-0 min-w-0 flex-1 bg-slate-50">

        <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center gap-2 sm:left-4 sm:right-auto">
          <button
            type="button"
            onClick={() => setShowValidation((current) => !current)}
            className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-primary shadow-sm transition hover:bg-slate-50 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ClipboardCheck size={17} />
            Validar flujo

            {validation.errors.length > 0 && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                {validation.errors.length}
              </span>
            )}
          </button>

          {onSave && (
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-primary shadow-sm transition hover:bg-slate-50 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Save size={17} />
              Guardar
            </button>
          )}
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => {
            setSelectedNodeId(node.id)
            setSelectedEdgeId(null)
          }}
          onEdgeClick={(_, edge) => {
            setSelectedEdgeId(edge.id)
            setSelectedNodeId(null)
          }}
          onPaneClick={() => {
            setSelectedNodeId(null)
            setSelectedEdgeId(null)
          }}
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
          <MiniMap nodeStrokeWidth={3} zoomable pannable />
        </ReactFlow>

        {showValidation && (
          <FlowValidationPanel
            validation={validation}
            onClose={() => setShowValidation(false)}
            onSelectNode={handleSelectValidationNode}
          />
        )}

      </div>

      {selectedNode && (
        <aside className="absolute inset-x-0 bottom-0 z-20 flex max-h-[78%] w-full shrink-0 flex-col rounded-t-xl border-t border-border bg-white shadow-2xl lg:static lg:max-h-none lg:w-80 lg:rounded-none lg:rounded-l-none lg:border-l lg:border-t-0 lg:shadow-none">

          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:p-5">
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

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Tipo de nodo
              </p>

              <p className="mt-2 text-sm font-medium capitalize text-primary">
                {selectedNode.type}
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

            {selectedNode.type === 'question' && (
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
                  {selectedNode.data.alternatives?.map((alternative) => (
                    <div key={alternative.id} className="flex gap-2">
                      <input
                        type="text"
                        value={alternative.label}
                        onChange={(event) =>
                          updateAlternative(
                            alternative.id,
                            event.target.value
                          )
                        }
                        className="min-w-0 flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                      />

                      <button
                        type="button"
                        onClick={() => removeAlternative(alternative.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        aria-label="Eliminar alternativa"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.type === 'condition' && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-primary">
                    Salidas de condición
                  </label>

                  <button
                    type="button"
                    onClick={addCondition}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    + Agregar
                  </button>
                </div>

                <div className="space-y-2">
                  {selectedNode.data.conditions?.map((condition) => (
                    <div key={condition.id} className="flex gap-2">
                      <input
                        type="text"
                        value={condition.label}
                        onChange={(event) =>
                          updateCondition(condition.id, event.target.value)
                        }
                        className="min-w-0 flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                      />

                      <button
                        type="button"
                        onClick={() => removeCondition(condition.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        aria-label="Eliminar condición"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isStartNode && (
              <div className="flex gap-2 rounded-lg bg-amber-50 p-3 text-amber-800">
                <AlertCircle size={18} className="shrink-0" />
                <p className="text-xs leading-relaxed">
                  El nodo inicial está protegido y no puede eliminarse.
                </p>
              </div>
            )}

          </div>

          <div className="space-y-2 border-t border-border p-3 sm:p-4">
            <button
              type="button"
              onClick={duplicateSelectedNode}
              disabled={isStartNode}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Copy size={17} />
              Duplicar nodo
            </button>

            <button
              type="button"
              onClick={deleteSelectedNode}
              disabled={isStartNode}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} />
              Eliminar nodo
            </button>
          </div>

        </aside>
      )}

      {selectedEdgeId && (
        <aside className="absolute inset-x-0 bottom-0 z-20 flex max-h-[78%] w-full shrink-0 flex-col rounded-t-xl border-t border-border bg-white shadow-2xl lg:static lg:max-h-none lg:w-80 lg:rounded-none lg:rounded-l-none lg:border-l lg:border-t-0 lg:shadow-none">

          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:p-5">
            <h2 className="font-semibold text-primary">
              Conexión seleccionada
            </h2>

            <button
              type="button"
              onClick={() => setSelectedEdgeId(null)}
              className="rounded-lg p-2 text-text-muted hover:bg-slate-100"
              aria-label="Cerrar propiedades"
            >
              <X size={18} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
            <p className="text-sm text-text-muted">
              Puedes eliminar esta conexión sin afectar los nodos.
            </p>
          </div>

          <div className="border-t border-border p-3 sm:p-4">
            <button
              type="button"
              onClick={deleteSelectedEdge}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              <Trash2 size={17} />
              Eliminar conexión
            </button>
          </div>

        </aside>
      )}

    </div>
  )
}

function FlowEditor({
  initialNodes,
  initialEdges,
  onSave,
}) {
  return (
    <ReactFlowProvider>
      <FlowEditorContent
        initialNodes={initialNodes}
        initialEdges={initialEdges}
        onSave={onSave}
      />
    </ReactFlowProvider>
  )
}

export default FlowEditor
