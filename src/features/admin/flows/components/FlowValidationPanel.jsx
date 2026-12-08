
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  ArrowRight,
} from 'lucide-react'

function FlowValidationPanel({ validation, onClose, onSelectNode }) {
  const { errors, warnings, isValid } = validation

  const handleSelect = (nodeId) => {
    if (!nodeId) return
    onSelectNode(nodeId)
  }

  return (
    <aside className="absolute right-4 top-4 z-20 w-96 max-w-[calc(100%-2rem)] overflow-hidden rounded-xl border border-border bg-white shadow-xl">

      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <h3 className="font-semibold text-primary">
            Validación del flujo
          </h3>
          <p className="mt-1 text-xs text-text-muted">
            Revisión de la estructura conversacional
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-text-muted hover:bg-slate-100"
          aria-label="Cerrar validación"
        >
          <X size={18} />
        </button>
      </div>

      <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">

        <div
          className={`flex items-center gap-3 rounded-lg p-3 ${
            isValid
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {isValid ? (
            <CheckCircle2 size={22} />
          ) : (
            <AlertCircle size={22} />
          )}

          <div>
            <p className="text-sm font-semibold">
              {isValid
                ? 'El flujo no tiene errores'
                : 'El flujo tiene errores'}
            </p>
            <p className="text-xs">
              {errors.length} errores · {warnings.length} advertencias
            </p>
          </div>
        </div>

        {errors.length > 0 && (
          <section>
            <div className="mb-2 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-600" />
              <h4 className="text-sm font-semibold text-red-700">
                Errores ({errors.length})
              </h4>
            </div>

            <div className="space-y-2">
              {errors.map((error, index) => (
                <button
                  key={`${error.nodeId}-${index}`}
                  type="button"
                  onClick={() => handleSelect(error.nodeId)}
                  disabled={!error.nodeId}
                  className="group w-full rounded-lg border border-red-100 bg-red-50/50 p-3 text-left transition hover:border-red-300 hover:bg-red-50 disabled:cursor-default"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-xs leading-relaxed text-red-800">
                      {error.message}
                    </span>
                    {error.nodeId && (
                      <ArrowRight
                        size={16}
                        className="mt-0.5 shrink-0 text-red-500 transition group-hover:translate-x-1"
                      />
                    )}
                  </span>

                  {error.nodeId && (
                    <span className="mt-2 block text-[11px] font-semibold text-red-600">
                      Ir al nodo
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {warnings.length > 0 && (
          <section>
            <div className="mb-2 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-600" />
              <h4 className="text-sm font-semibold text-amber-700">
                Advertencias ({warnings.length})
              </h4>
            </div>

            <div className="space-y-2">
              {warnings.map((warning, index) => (
                <button
                  key={`${warning.nodeId}-${index}`}
                  type="button"
                  onClick={() => handleSelect(warning.nodeId)}
                  disabled={!warning.nodeId}
                  className="group w-full rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-left transition hover:border-amber-300 hover:bg-amber-50 disabled:cursor-default"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-xs leading-relaxed text-amber-800">
                      {warning.message}
                    </span>
                    {warning.nodeId && (
                      <ArrowRight
                        size={16}
                        className="mt-0.5 shrink-0 text-amber-600 transition group-hover:translate-x-1"
                      />
                    )}
                  </span>

                  {warning.nodeId && (
                    <span className="mt-2 block text-[11px] font-semibold text-amber-700">
                      Ir al nodo
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {isValid && warnings.length === 0 && (
          <div className="rounded-lg border border-green-100 bg-green-50/50 p-3">
            <p className="text-xs leading-relaxed text-green-800">
              Todos los nodos y recorridos cumplen las validaciones estructurales.
            </p>
          </div>
        )}

        <p className="text-xs leading-relaxed text-text-muted">
          Las advertencias no impiden la validación, pero se recomienda revisarlas antes de publicar.
        </p>

      </div>
    </aside>
  )
}

export default FlowValidationPanel
