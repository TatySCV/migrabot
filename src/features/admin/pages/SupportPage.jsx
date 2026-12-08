
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Eye,
  X,
  Inbox,
  Clock3,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react'

import AdminLayout from '../components/AdminLayout'

const STORAGE_KEY = 'migrabot_support_requests_v1'

const statuses = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'in_review', label: 'En revisión' },
  { value: 'answered', label: 'Respondida' },
  { value: 'closed', label: 'Cerrada' },
]

const statusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  in_review: 'bg-blue-100 text-blue-700',
  answered: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-600',
}

function getRequests() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const parsed = stored ? JSON.parse(stored) : []

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Error al recuperar solicitudes:', error)
    return []
  }
}

function formatDate(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('es-CL')
}

function formatDateTime(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleString('es-CL')
}

function getStatusLabel(status) {
  return statuses.find((item) => item.value === status)?.label || 'Pendiente'
}

function SupportPage() {
  const [requests, setRequests] = useState(getRequests)
  const [selectedRequestId, setSelectedRequestId] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [reply, setReply] = useState('')
  const [assignedTo, setAssignedTo] = useState('')

  const selectedRequest = requests.find(
    (request) => request.id === selectedRequestId
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
  }, [requests])

  const counts = useMemo(() => ({
    pending: requests.filter((r) => r.status === 'pending').length,
    in_review: requests.filter((r) => r.status === 'in_review').length,
    answered: requests.filter((r) => r.status === 'answered').length,
    closed: requests.filter((r) => r.status === 'closed').length,
  }), [requests])

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus =
        statusFilter === 'all' || request.status === statusFilter

      const searchText = search.toLowerCase()

      const matchesSearch = [
        request.name,
        request.email,
        request.subject,
      ].some((value) =>
        (value || '').toLowerCase().includes(searchText)
      )

      return matchesStatus && matchesSearch
    })
  }, [requests, search, statusFilter])

  const openRequest = (request) => {
    setSelectedRequestId(request.id)
    setReply('')
    setAssignedTo(request.assignedTo || '')
  }

  const closeRequest = () => {
    setSelectedRequestId(null)
    setReply('')
  }

  const updateRequest = (id, changes) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id
          ? { ...request, ...changes, updatedAt: new Date().toISOString() }
          : request
      )
    )
  }

  const handleStatusChange = (event) => {
    if (!selectedRequest) return

    updateRequest(selectedRequest.id, {
      status: event.target.value,
    })
  }

  const handleAssignmentChange = (event) => {
    setAssignedTo(event.target.value)
  }

  const saveAssignment = () => {
    if (!selectedRequest) return

    updateRequest(selectedRequest.id, {
      assignedTo: assignedTo.trim(),
    })
  }

  const handleReply = (event) => {
    event.preventDefault()

    if (!selectedRequest || !reply.trim()) return

    const newResponse = {
      id: `response-${Date.now()}`,
      message: reply.trim(),
      createdAt: new Date().toISOString(),
      author: 'Administrador',
    }

    updateRequest(selectedRequest.id, {
      responses: [
        ...(selectedRequest.responses || []),
        newResponse,
      ],
      status: 'answered',
    })

    setReply('')
  }

  const statCards = [
    {
      label: 'Pendientes',
      value: counts.pending,
      icon: Clock3,
      color: 'text-amber-600',
    },
    {
      label: 'En revisión',
      value: counts.in_review,
      icon: MessageSquare,
      color: 'text-blue-600',
    },
    {
      label: 'Respondidas',
      value: counts.answered,
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      label: 'Cerradas',
      value: counts.closed,
      icon: Inbox,
      color: 'text-gray-500',
    },
  ]

  return (
    <AdminLayout>
      <section className="min-w-0 space-y-6">
        {/* Encabezado */}
        <div>
          <h1 className="text-xl font-semibold text-primary">
            Solicitudes de atención
          </h1>

          <p className="mt-1 text-sm text-text-muted">
            Gestiona y da seguimiento a las consultas derivadas por Migrabot.
          </p>
        </div>

        {/* Indicadores */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="min-w-0 rounded-xl border border-border bg-white p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-text-muted">
                    {stat.label}
                  </p>

                  <Icon
                    size={19}
                    className={`shrink-0 ${stat.color}`}
                  />
                </div>

                <p className="mt-2 text-2xl font-semibold text-primary sm:mt-3 sm:text-3xl">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </div>

        {/* Bandeja de solicitudes */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-white">
          {/* Encabezado y filtros */}
          <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-primary">
                Bandeja de solicitudes
              </h2>

              <p className="mt-1 text-sm text-text-muted">
                {filteredRequests.length} solicitudes encontradas
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar solicitud..."
                  className="w-full min-w-0 rounded-lg border border-border py-3 pl-9 pr-3 text-sm outline-none focus:border-primary sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full min-w-0 rounded-lg border border-border bg-white px-3 py-3 text-sm outline-none focus:border-primary sm:w-auto"
              >
                <option value="all">Todos los estados</option>

                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resultados */}
          {filteredRequests.length > 0 ? (
            <>
              {/* Vista móvil: tarjetas */}
              <div className="grid gap-3 p-4 lg:hidden">
                {filteredRequests.map((request) => (
                  <article
                    key={request.id}
                    className="min-w-0 rounded-xl border border-border p-4"
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words font-semibold text-primary">
                          {request.name || 'Sin nombre'}
                        </h3>

                        <p className="mt-1 break-all text-xs text-text-muted">
                          {request.email || 'Sin correo'}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          statusStyles[request.status] || statusStyles.pending
                        }`}
                      >
                        {getStatusLabel(request.status)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-border pt-3">
                      <div>
                        <p className="text-xs text-text-muted">
                          Asunto
                        </p>
                        <p className="mt-1 break-words text-sm text-text">
                          {request.subject || 'Sin asunto'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-text-muted">
                            Fecha
                          </p>
                          <p className="mt-1 text-sm text-text">
                            {formatDate(request.createdAt)}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-text-muted">
                            Responsable
                          </p>
                          <p className="mt-1 break-words text-sm text-text">
                            {request.assignedTo || 'Sin asignar'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => openRequest(request)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-blue-50"
                      >
                        <Eye size={17} />
                        Ver solicitud
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Vista escritorio: tabla */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead className="border-b border-border bg-background text-text-muted">
                    <tr>
                      <th className="px-5 py-4 font-medium">Solicitante</th>
                      <th className="px-5 py-4 font-medium">Asunto</th>
                      <th className="px-5 py-4 font-medium">Fecha</th>
                      <th className="px-5 py-4 font-medium">Responsable</th>
                      <th className="px-5 py-4 font-medium">Estado</th>
                      <th className="px-5 py-4 text-right font-medium">Acciones</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {filteredRequests.map((request) => (
                      <tr
                        key={request.id}
                        className="transition hover:bg-background/60"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-primary">
                            {request.name}
                          </p>

                          <p className="mt-1 text-xs text-text-muted">
                            {request.email}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-text">
                          {request.subject}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-text-muted">
                          {formatDate(request.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-text-muted">
                          {request.assignedTo || 'Sin asignar'}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                              statusStyles[request.status] || statusStyles.pending
                            }`}
                          >
                            {getStatusLabel(request.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openRequest(request)}
                            title="Ver solicitud"
                            aria-label={`Ver solicitud de ${request.name}`}
                            className="rounded-lg p-2 text-text-muted transition hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-16 text-center sm:min-h-[380px]">
              <div className="rounded-full bg-background p-4">
                <Inbox size={30} className="text-text-muted" />
              </div>

              <h3 className="mt-4 font-semibold text-primary">
                {requests.length === 0
                  ? 'No hay solicitudes todavía'
                  : 'No encontramos solicitudes'}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-text-muted">
                {requests.length === 0
                  ? 'Cuando una persona solicite atención desde Migrabot, su caso aparecerá aquí.'
                  : 'Prueba cambiando los filtros o el término de búsqueda.'}
              </p>
            </div>
          )}
        </div>

        {/* Detalle de solicitud */}
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <button
              type="button"
              aria-label="Cerrar detalle"
              onClick={closeRequest}
              className="absolute inset-0 cursor-default"
            />

            <aside className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-xl">
              {/* Encabezado del panel */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-white p-4 sm:p-5">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-primary">
                    Detalle de solicitud
                  </h2>

                  <p className="mt-1 break-all text-xs text-text-muted">
                    {selectedRequest.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeRequest}
                  className="shrink-0 rounded-lg p-2 text-text-muted hover:bg-background"
                  aria-label="Cerrar"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 space-y-6 p-4 sm:p-5">
                {/* Información del solicitante */}
                <section>
                  <h3 className="mb-3 font-semibold text-primary">
                    Información del solicitante
                  </h3>

                  <div className="space-y-2 break-words text-sm">
                    <p>
                      <strong>Nombre:</strong> {selectedRequest.name}
                    </p>
                    <p className="break-all">
                      <strong>Correo:</strong> {selectedRequest.email}
                    </p>
                    <p>
                      <strong>Asunto:</strong> {selectedRequest.subject}
                    </p>
                  </div>
                </section>

                {/* Mensaje */}
                <section>
                  <h3 className="mb-2 font-semibold text-primary">
                    Mensaje
                  </h3>

                  <div className="whitespace-pre-wrap break-words rounded-lg bg-background p-4 text-sm leading-relaxed text-text">
                    {selectedRequest.message}
                  </div>
                </section>

                {/* Gestión */}
                <section className="space-y-3">
                  <h3 className="font-semibold text-primary">
                    Gestión de la solicitud
                  </h3>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-text">
                      Estado
                    </label>

                    <select
                      value={selectedRequest.status}
                      onChange={handleStatusChange}
                      className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm outline-none focus:border-primary"
                    >
                      {statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-text">
                      Responsable
                    </label>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        value={assignedTo}
                        onChange={handleAssignmentChange}
                        placeholder="Nombre del administrador"
                        className="min-w-0 flex-1 rounded-lg border border-border px-3 py-3 text-sm outline-none focus:border-primary"
                      />

                      <button
                        type="button"
                        onClick={saveAssignment}
                        className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-primary-light sm:w-auto"
                      >
                        Asignar
                      </button>
                    </div>
                  </div>
                </section>

                {/* Historial de respuestas */}
                <section>
                  <h3 className="mb-3 font-semibold text-primary">
                    Historial de respuestas
                  </h3>

                  <div className="space-y-3">
                    {(selectedRequest.responses || []).map((response) => (
                      <div
                        key={response.id}
                        className="min-w-0 rounded-lg border border-border p-4"
                      >
                        <p className="text-xs font-medium text-primary">
                          {response.author || 'Administrador'}
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-text">
                          {response.message}
                        </p>

                        <p className="mt-2 text-xs text-text-muted">
                          {formatDateTime(response.createdAt)}
                        </p>
                      </div>
                    ))}

                    {(selectedRequest.responses || []).length === 0 && (
                      <p className="text-sm text-text-muted">
                        Todavía no hay respuestas registradas.
                      </p>
                    )}
                  </div>
                </section>

                {/* Registrar respuesta */}
                <form onSubmit={handleReply} className="space-y-3">
                  <label
                    htmlFor="support-reply"
                    className="block text-sm font-medium text-text"
                  >
                    Registrar respuesta
                  </label>

                  <textarea
                    id="support-reply"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    rows={4}
                    required
                    placeholder="Escribe la respuesta..."
                    className="w-full resize-y rounded-lg border border-border px-3 py-3 text-sm outline-none focus:border-primary"
                  />

                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Registrar respuesta
                  </button>

                  <p className="text-xs leading-relaxed text-text-muted">
                    Esta acción registra una respuesta en el historial local.
                    Todavía no envía correos electrónicos al solicitante.
                  </p>
                </form>
              </div>
            </aside>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}

export default SupportPage
