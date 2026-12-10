
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Eye,
  X,
  Inbox,
  Clock3,
  CheckCircle2,
  MessageSquare,
  Mail,
  Copy,
  Check,
} from 'lucide-react'

import AdminLayout from '../components/AdminLayout'
import {
  buildRequestConfirmationEmail,
  buildRequestResponseEmail,
} from '../../support/services/supportEmailTemplates'

const STORAGE_KEY = 'migrabot_support_requests_v1'
const REPLY_WINDOW_HOURS = 24
const REPLY_WINDOW_MS = REPLY_WINDOW_HOURS * 60 * 60 * 1000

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

function isUserMessage(message) {
  const role = String(message?.role || '').toLowerCase()
  const author = String(message?.author || '').toLowerCase()

  return (
    role === 'user' ||
    role === 'citizen' ||
    author.includes('solicitante') ||
    author.includes('usuario')
  )
}

function getLastOperatorResponse(request) {
  return (request?.responses || [])
    .filter((message) => !isUserMessage(message))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )[0]
}

function getReplyDeadline(request) {
  if (request?.replyDeadline) {
    const deadline = new Date(request.replyDeadline)

    return Number.isNaN(deadline.getTime()) ? null : deadline
  }

  const lastResponse = getLastOperatorResponse(request)

  if (!lastResponse?.createdAt) return null

  const responseDate = new Date(lastResponse.createdAt)

  if (Number.isNaN(responseDate.getTime())) return null

  return new Date(responseDate.getTime() + REPLY_WINDOW_MS)
}

function EmailPreview({ title, email }) {
  const [copied, setCopied] = useState(false)

  if (!email) return null

  const emailContent = [
    `Para: ${email.to}`,
    `Asunto: ${email.subject}`,
    '',
    email.text,
  ].join('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailContent)
      setCopied(true)

      window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch (error) {
      console.error('No fue posible copiar el correo:', error)
      window.alert('No fue posible copiar el borrador.')
    }
  }

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Mail size={18} className="text-primary" />
          <h4 className="text-sm font-semibold text-primary">
            {title}
          </h4>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-primary transition hover:bg-background"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copiado' : 'Copiar borrador'}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="text-xs font-medium text-text-muted">
            Destinatario
          </p>
          <p className="mt-1 break-all text-sm text-text">
            {email.to}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-text-muted">
            Asunto
          </p>
          <p className="mt-1 text-sm font-medium text-text">
            {email.subject}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-text-muted">
            Contenido del correo
          </p>
          <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-background p-4 font-sans text-sm leading-relaxed text-text">
            {email.text}
          </pre>
        </div>
      </div>

      <p className="mt-3 text-xs text-amber-700">
        Borrador de demostración. Este correo todavía no ha sido enviado.
      </p>
    </div>
  )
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
        request.trackingNumber,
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

    const newStatus = event.target.value
    const now = new Date().toISOString()

    if (newStatus === 'answered') {
      // Una solicitud solo pasa a Respondida al registrar
      // una respuesta real del equipo.
      return
    }

    if (newStatus === 'closed') {
      updateRequest(selectedRequest.id, {
        status: 'closed',
        replyDeadline: null,
        closedAt: now,
        closeReason: 'manually_closed',
      })
      return
    }

    updateRequest(selectedRequest.id, {
      status: newStatus,
      replyDeadline: null,
      closedAt: null,
      closeReason: null,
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

    if (selectedRequest.status === 'closed') {
      window.alert('Esta solicitud está cerrada y no admite nuevas respuestas.')
      return
    }

    const now = new Date()
    const createdAt = now.toISOString()
    const replyDeadline = new Date(
      now.getTime() + REPLY_WINDOW_MS
    ).toISOString()

    const newResponse = {
      id: `message-${Date.now()}`,
      role: 'admin',
      message: reply.trim(),
      createdAt,
      author: 'Administrador',
    }

    updateRequest(selectedRequest.id, {
      responses: [
        ...(selectedRequest.responses || []),
        newResponse,
      ],
      status: 'answered',
      replyDeadline,
      closedAt: null,
      closeReason: null,
      lastOperatorResponseAt: createdAt,
    })

    setReply('')
  }

  const confirmationEmail = selectedRequest?.trackingNumber
    ? buildRequestConfirmationEmail(selectedRequest)
    : null

  const latestResponse = selectedRequest?.responses?.length
    ? selectedRequest.responses[selectedRequest.responses.length - 1]
    : null

  const responseEmail =
    selectedRequest && latestResponse && !isUserMessage(latestResponse)
      ? buildRequestResponseEmail(selectedRequest, latestResponse)
      : null

  const currentDeadline = selectedRequest
    ? getReplyDeadline(selectedRequest)
    : null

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
      <section className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-primary">
            Solicitudes de atención
          </h1>

          <p className="mt-1 text-sm text-text-muted">
            Gestiona y da seguimiento a las consultas derivadas por Migrabot.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-text-muted">
                    {stat.label}
                  </p>

                  <Icon size={20} className={stat.color} />
                </div>

                <p className="mt-3 text-3xl font-semibold text-primary">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </div>

        <div className="rounded-xl border border-border bg-white">
          <div className="flex flex-col gap-4 border-b border-border p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-primary">
                Bandeja de solicitudes
              </h2>

              <p className="mt-1 text-sm text-text-muted">
                {filteredRequests.length} solicitudes encontradas
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar solicitud..."
                  className="w-full rounded-lg border border-border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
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

          {filteredRequests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-border bg-background text-text-muted">
                  <tr>
                    <th className="px-5 py-4 font-medium">Seguimiento</th>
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
                    <tr key={request.id} className="hover:bg-background/60">
                      <td className="px-5 py-4 font-medium text-primary">
                        {request.trackingNumber || '—'}
                      </td>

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

                      <td className="px-5 py-4 text-text-muted">
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleDateString('es-CL')
                          : '—'}
                      </td>

                      <td className="px-5 py-4 text-text-muted">
                        {request.assignedTo || 'Sin asignar'}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[request.status] || statusStyles.pending}`}
                        >
                          {statuses.find(
                            (status) => status.value === request.status
                          )?.label || 'Pendiente'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openRequest(request)}
                          title="Ver solicitud"
                          className="rounded-lg p-2 text-text-muted hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full bg-background p-4">
                <Inbox size={30} className="text-text-muted" />
              </div>

              <h3 className="mt-4 font-semibold text-primary">
                {requests.length === 0
                  ? 'No hay solicitudes todavía'
                  : 'No encontramos solicitudes'}
              </h3>

              <p className="mt-2 max-w-md text-sm text-text-muted">
                {requests.length === 0
                  ? 'Cuando una persona solicite atención desde Migrabot, su caso aparecerá aquí.'
                  : 'Prueba cambiando los filtros o el término de búsqueda.'}
              </p>
            </div>
          )}
        </div>

        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <button
              type="button"
              aria-label="Cerrar detalle"
              onClick={() => setSelectedRequestId(null)}
              className="absolute inset-0 cursor-default"
            />

            <aside className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-border p-5">
                <div>
                  <h2 className="text-lg font-semibold text-primary">
                    Detalle de solicitud
                  </h2>

                  <p className="mt-1 text-xs text-text-muted">
                    {selectedRequest.trackingNumber || selectedRequest.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRequestId(null)}
                  className="rounded-lg p-2 text-text-muted hover:bg-background"
                  aria-label="Cerrar"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 space-y-6 p-5">
                <section>
                  <h3 className="mb-3 font-semibold text-primary">
                    Información del solicitante
                  </h3>

                  <div className="space-y-2 text-sm">
                    <p><strong>Nombre:</strong> {selectedRequest.name}</p>
                    <p><strong>Correo:</strong> {selectedRequest.email}</p>
                    <p><strong>Asunto:</strong> {selectedRequest.subject}</p>
                    <p>
                      <strong>Número de seguimiento:</strong>{' '}
                      {selectedRequest.trackingNumber || 'No disponible'}
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-2 font-semibold text-primary">
                    Mensaje
                  </h3>

                  <div className="whitespace-pre-wrap break-words rounded-lg bg-background p-4 text-sm leading-relaxed text-text">
                    {selectedRequest.message}
                  </div>
                </section>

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
                      className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm"
                    >
                      {statuses.map((status) => (
                        <option
                          key={status.value}
                          value={status.value}
                          disabled={status.value === 'answered'}
                        >
                          {status.label}
                        </option>
                      ))}
                    </select>

                    <p className="mt-2 text-xs text-text-muted">
                      Para marcar una solicitud como respondida, registra una respuesta al solicitante.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-text">
                      Responsable
                    </label>

                    <div className="flex gap-2">
                      <input
                        value={assignedTo}
                        onChange={handleAssignmentChange}
                        placeholder="Nombre del administrador"
                        className="min-w-0 flex-1 rounded-lg border border-border px-3 py-2.5 text-sm"
                      />

                      <button
                        type="button"
                        onClick={saveAssignment}
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-light"
                      >
                        Asignar
                      </button>
                    </div>
                  </div>

                  {selectedRequest.status === 'answered' && currentDeadline && (
                    <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                      <p className="font-semibold">
                        Plazo de contestación
                      </p>
                      <p className="mt-1">
                        {currentDeadline.toLocaleString('es-CL')}
                      </p>
                      <p className="mt-1 text-xs">
                        El solicitante dispone de 24 horas desde la última respuesta del equipo.
                      </p>
                    </div>
                  )}
                </section>

                <section>
                  <h3 className="mb-3 font-semibold text-primary">
                    Historial de respuestas
                  </h3>

                  <div className="space-y-3">
                    {(selectedRequest.responses || []).map((response) => (
                      <div
                        key={response.id}
                        className="rounded-lg border border-border p-4"
                      >
                        <p className="text-xs font-medium text-primary">
                          {response.author || 'Administrador'}
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-text">
                          {response.message}
                        </p>

                        <p className="mt-2 text-xs text-text-muted">
                          {new Date(response.createdAt).toLocaleString('es-CL')}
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

                {selectedRequest.status !== 'closed' && (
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
                      className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Registrar respuesta
                    </button>

                    <p className="text-xs text-text-muted">
                      La respuesta se guarda en el historial y queda disponible
                      para la consulta pública. Se inicia un nuevo plazo de 24 horas.
                      No se envía ningún correo.
                    </p>
                  </form>
                )}

                {selectedRequest.status === 'closed' && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                    Esta solicitud está cerrada. No admite nuevas respuestas ni contestaciones.
                  </div>
                )}

                <section className="space-y-4 border-t border-border pt-5">
                  <div>
                    <h3 className="font-semibold text-primary">
                      Plantillas de correo
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-text-muted">
                      Vista previa de los mensajes que se utilizarán cuando
                      se habilite el servicio de correo.
                    </p>
                  </div>

                  {confirmationEmail ? (
                    <EmailPreview
                      title="Confirmación de recepción"
                      email={confirmationEmail}
                    />
                  ) : (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      Esta solicitud no tiene número de seguimiento. No se
                      puede generar la plantilla de confirmación.
                    </p>
                  )}

                  {responseEmail && (
                    <EmailPreview
                      title="Notificación de respuesta"
                      email={responseEmail}
                    />
                  )}

                  {!responseEmail && (
                    <p className="rounded-lg bg-background p-3 text-sm text-text-muted">
                      La plantilla de respuesta estará disponible cuando
                      registres una respuesta para esta solicitud.
                    </p>
                  )}
                </section>
              </div>
            </aside>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}

export default SupportPage
