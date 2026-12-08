
import { useState } from 'react'
import { MessageCircle } from 'lucide-react'

import ServiceCard from './ServiceCard'
import { getFlows } from '../../admin/flows/services/flowStorage'

function ServiceSection() {
  const [selectedFlow, setSelectedFlow] = useState(null)

  const publishedFlows = getFlows().filter(
    (flow) => flow.status === 'published'
  )

  const handleFlowClick = (flow) => {
    setSelectedFlow(flow)
  }

  return (
    <section
      id="servicios"
      className="bg-white py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-wider text-secondary-dark">
            ¿Qué necesitas?
          </span>

          <h2 className="mt-3 text-3xl font-bold text-primary md:text-4xl">
            Encuentra la orientación que buscas
          </h2>

          <p className="mt-4 leading-relaxed text-text-muted">
            Selecciona el tema de tu consulta y sigue las alternativas
            disponibles para encontrar información sobre tu procedimiento.
          </p>
        </div>

        {publishedFlows.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {publishedFlows.map((flow) => (
              <ServiceCard
                key={flow.id}
                icon={MessageCircle}
                title={flow.name}
                description={flow.description}
                onClick={() => handleFlowClick(flow)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background px-6 py-12 text-center">
            <MessageCircle
              size={32}
              className="mx-auto text-text-muted"
            />

            <h3 className="mt-4 text-lg font-semibold text-primary">
              Próximamente habrá orientaciones disponibles
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-muted">
              Actualmente no hay flujos de orientación publicados.
              Vuelve a consultar más adelante.
            </p>
          </div>
        )}

        {selectedFlow && (
          <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Orientación seleccionada
                </p>

                <h3 className="mt-1 font-semibold text-primary">
                  {selectedFlow.name}
                </h3>

                <p className="mt-1 text-sm text-text-muted">
                  {selectedFlow.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFlow(null)}
                className="self-start text-sm font-medium text-primary hover:underline sm:self-center"
              >
                Cambiar selección
              </button>
            </div>

            <p className="mt-4 border-t border-primary/10 pt-3 text-xs text-text-muted">
              La conexión con la conversación guiada de este flujo
              se implementará en la siguiente etapa.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ServiceSection
