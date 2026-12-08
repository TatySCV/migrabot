
import { Handle, Position } from '@xyflow/react'
import { GitBranch } from 'lucide-react'

function ConditionNode({ data, selected }) {
  const conditions = data.conditions || [
    { id: 'yes', label: 'Sí' },
    { id: 'no', label: 'No' },
  ]

  return (
    <div
      className={`w-64 overflow-visible rounded-xl border-2 bg-white shadow-sm transition-all ${
        selected
          ? 'border-primary shadow-md'
          : 'border-amber-200'
      }`}
    >
      <div className="flex items-center gap-3 rounded-t-lg bg-amber-50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
          <GitBranch size={19} />
        </div>

        <div>
          <p className="text-sm font-bold text-primary">
            Condición
          </p>
          <p className="text-xs text-text-muted">
            División del recorrido
          </p>
        </div>
      </div>

      <div className="p-3">
        <p className="text-sm font-semibold text-slate-800">
          {data.label || 'Nueva condición'}
        </p>

        {data.content && (
          <p className="mt-1 text-xs text-text-muted">
            {data.content}
          </p>
        )}

        <div className="mt-3 space-y-2">
          {conditions.map((condition) => (
            <div
              key={condition.id}
              className="relative rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2"
            >
              <p className="pr-3 text-xs font-medium text-slate-700">
                {condition.label}
              </p>

              <Handle
                type="source"
                position={Position.Right}
                id={condition.id}
                style={{ top: '50%' }}
                className="!h-3 !w-3 !border-2 !border-white !bg-amber-600"
              />
            </div>
          ))}
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-white !bg-amber-600"
      />
    </div>
  )
}

export default ConditionNode
