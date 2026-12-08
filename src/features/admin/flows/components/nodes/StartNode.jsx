
import { Handle, Position } from '@xyflow/react'
import { Play } from 'lucide-react'

function StartNode({ data, selected }) {
  return (
    <div
      className={`min-w-52 rounded-xl border-2 bg-white shadow-sm transition-all ${
        selected
          ? 'border-primary shadow-md'
          : 'border-green-200'
      }`}
    >
      <div className="flex items-center gap-3 rounded-t-lg bg-green-50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600">
          <Play size={19} />
        </div>

        <div>
          <p className="text-sm font-bold text-primary">
            Inicio
          </p>
          <p className="text-xs text-text-muted">
            Punto de entrada
          </p>
        </div>
      </div>

      <div className="px-3 py-3">
        <p className="text-sm font-medium text-slate-700">
          {data.label || 'Inicio de conversación'}
        </p>

        {data.content && (
          <p className="mt-1 text-xs text-text-muted">
            {data.content}
          </p>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-white !bg-green-600"
      />
    </div>
  )
}

export default StartNode
