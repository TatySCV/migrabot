
import { Handle, Position } from '@xyflow/react'
import { MessageCircleQuestion } from 'lucide-react'

function QuestionNode({ data, selected }) {
  const alternatives = data.alternatives || []

  return (
    <div
      className={`w-64 overflow-visible rounded-xl border-2 bg-white shadow-sm transition-all ${
        selected
          ? 'border-primary shadow-md'
          : 'border-blue-200'
      }`}
    >
      <div className="flex items-center gap-3 rounded-t-lg bg-blue-50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
          <MessageCircleQuestion size={19} />
        </div>

        <div>
          <p className="text-sm font-bold text-primary">
            Pregunta
          </p>
          <p className="text-xs text-text-muted">
            Selección de alternativas
          </p>
        </div>
      </div>

      <div className="p-3">
        <p className="text-sm font-semibold text-slate-800">
          {data.label || 'Nueva pregunta'}
        </p>

        {data.content && (
          <p className="mt-1 text-xs text-text-muted">
            {data.content}
          </p>
        )}

        <div className="mt-3 space-y-2">
          {alternatives.map((alternative, index) => {
            const alternativeId =
              typeof alternative === 'string'
                ? `alternative-${index}`
                : alternative.id

            const alternativeLabel =
              typeof alternative === 'string'
                ? alternative
                : alternative.label

            return (
              <div
                key={alternativeId}
                className="relative rounded-lg border border-blue-100 bg-blue-50/50 px-3 py-2"
              >
                <p className="pr-3 text-xs font-medium text-slate-700">
                  {alternativeLabel}
                </p>

                <Handle
                  type="source"
                  position={Position.Right}
                  id={alternativeId}
                  style={{ top: '50%' }}
                  className="!h-3 !w-3 !border-2 !border-white !bg-blue-600"
                />
              </div>
            )
          })}
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-white !bg-blue-600"
      />
    </div>
  )
}

export default QuestionNode
