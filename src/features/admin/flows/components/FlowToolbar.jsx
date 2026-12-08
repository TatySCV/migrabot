
import { useState } from 'react'
import {
  Play,
  MessageCircleQuestion,
  MessageSquareText,
  GitBranch,
  Plus,
  ChevronDown,
  X,
} from 'lucide-react'

const nodeOptions = [
  {
    type: 'start',
    label: 'Inicio',
    description: 'Punto de entrada del flujo',
    icon: Play,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    type: 'question',
    label: 'Pregunta',
    description: 'Pregunta con alternativas',
    icon: MessageCircleQuestion,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    type: 'answer',
    label: 'Respuesta',
    description: 'Información para el usuario',
    icon: MessageSquareText,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    type: 'condition',
    label: 'Condición',
    description: 'Divide el recorrido del flujo',
    icon: GitBranch,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
]

function FlowToolbar({ onAddNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleAddNode = (type) => {
    onAddNode(type)
    setMobileOpen(false)
  }

  const renderNodeOptions = () =>
    nodeOptions.map((node) => {
      const Icon = node.icon

      return (
        <button
          key={node.type}
          type="button"
          onClick={() => handleAddNode(node.type)}
          className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary hover:bg-slate-50"
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${node.bg} ${node.color}`}
          >
            <Icon size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-primary">
              {node.label}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {node.description}
            </p>
          </div>

          <Plus size={16} className="shrink-0 text-text-muted" />
        </button>
      )
    })

  return (
    <>
      {/* Panel de escritorio */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-white lg:flex">
        <div className="border-b border-border p-5">
          <h2 className="font-semibold text-primary">
            Elementos del flujo
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Agrega elementos al lienzo.
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {renderNodeOptions()}
        </div>

        <div className="border-t border-border p-4">
          <p className="text-xs leading-relaxed text-text-muted">
            Selecciona un elemento para incorporarlo al editor.
            Después podrás moverlo y conectarlo con otros nodos.
          </p>
        </div>
      </aside>

      {/* Panel móvil */}
      <div className="w-full shrink-0 border-b border-border bg-white lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
        >
          <div>
            <p className="text-sm font-semibold text-primary">
              Elementos del flujo
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Agrega nodos al lienzo
            </p>
          </div>

          {mobileOpen ? (
            <X size={20} className="shrink-0 text-primary" />
          ) : (
            <ChevronDown size={20} className="shrink-0 text-primary" />
          )}
        </button>

        {mobileOpen && (
          <div className="space-y-3 border-t border-border bg-slate-50 p-4">
            {renderNodeOptions()}

            <p className="text-xs leading-relaxed text-text-muted">
              Selecciona un elemento para incorporarlo al editor.
              Después podrás moverlo y conectarlo con otros nodos.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

export default FlowToolbar
