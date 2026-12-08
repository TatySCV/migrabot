
import { Handle, Position } from '@xyflow/react'
import { MessageSquareText, BookOpen } from 'lucide-react'

function AnswerNode({ data, selected }) {
  return (
    <div
      className={`w-64 overflow-visible rounded-xl border-2 bg-white shadow-sm transition-all ${
        selected
          ? 'border-primary shadow-md'
          : 'border-purple-200'
      }`}
    >
      <div className="flex items-center gap-3 rounded-t-lg bg-purple-50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
          <MessageSquareText size={19} />
        </div>

        <div>
          <p className="text-sm font-bold text-primary">
            Respuesta
          </p>
          <p className="text-xs text-text-muted">
            Información para el usuario
          </p>
        </div>
      </div>

      <div className="space-y-3 p-3">
        <p className="text-sm font-semibold text-slate-800">
          {data.label || 'Nueva respuesta'}
        </p>

        <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
          {data.content || 'Aquí aparecerá el contenido de la respuesta.'}
        </p>

        {data.sources?.length > 0 && (
          <div className="border-t border-purple-100 pt-2">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-purple-700">
              <BookOpen size={14} />
              Fuentes oficiales
            </div>

            {data.sources.map((source, index) => (
              <p
                key={index}
                className="mb-1 text-xs text-text-muted"
              >
                • {source.name || source.title || 'Fuente asociada'}
              </p>
            ))}
          </div>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-white !bg-purple-600"
      />

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-white !bg-purple-600"
      />
    </div>
  )
}

export default AnswerNode
