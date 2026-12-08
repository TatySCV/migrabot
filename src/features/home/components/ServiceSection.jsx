import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'

import ServiceCard from './ServiceCard'
import { getFlows } from '../../admin/flows/services/flowStorage'

function ServiceSection() {
  const navigate = useNavigate()

  const publishedFlows = useMemo(() => {
    return getFlows().filter(
      (flow) => flow.status === 'published'
    )
  }, [])

  const handleFlowClick = (flowId) => {
    navigate(`/orientacion/${flowId}`)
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
                onClick={() => handleFlowClick(flow.id)}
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
      </div>
    </section>
  )
}

export default ServiceSection