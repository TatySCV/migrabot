
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle2,
  MessageSquare,
  AlertCircle,
  TicketCheck,
  Send,
  LockKeyhole,
} from 'lucide-react'

const SUPPORT_STORAGE_KEY = 'migrabot_support_requests_v1'
const REPLY_WINDOW_HOURS = 24

function formatDate(date) {
  if (!date) return 'No disponible'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return 'No disponible'

  return parsedDate.toLocaleString('es-CL', {
    dateStyle: 'long',
    timeStyle: 'short',
  })
}

function getResponses(request) {
  if (Array.isArray(request?.responses)) {
    return request.responses
  }

  return []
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
  return getResponses(request)
    .filter((message) => !isUserMessage(message))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )[0]
}

function getReplyDeadline(request) {
  if (request?.replyDeadline) {
    return new Date(request.replyDeadline)
  }

  const lastOperatorResponse = getLastOperatorResponse(request)

  if (!lastOperatorResponse?.createdAt) {
    return null
  }

  const responseDate = new Date(lastOperatorResponse.createdAt)

  if (Number.isNaN(responseDate.getTime())) {
    return null
  }

  return new Date(
    responseDate.getTime() +
      REPLY_WINDOW_HOURS * 60 * 60 * 1000
  )
}

function isReplyWindowOpen(request) {
  if (request?.status !== 'answered') return false

  const deadline = getReplyDeadline(request)

  return Boolean(
    deadline &&
    !Number.isNaN(deadline.getTime()) &&
    deadline.getTime() > Date.now()
  )
}

function getStatusInfo(status) {
  const normalizedStatus = String(status || '').toLowerCase()

  if (['closed', 'resolved'].includes(normalizedStatus)) {
    return {
      label: 'Cerrada',
      description:
        'Esta solicitud fue cerrada. Ya no es posible enviar nuevas contestaciones.',
      icon: LockKeyhole,
      color: 'text-slate-700',
      background: 'bg-slate-100',
    }
  }

  if (['answered', 'responded'].includes(normalizedStatus)) {
    return {
      label: 'Respondida',
      description:
        'El equipo de atención ha respondido tu solicitud. Puedes enviar una contestación dentro del plazo disponible.',
      icon: CheckCircle2,
      color: 'text-green-700',
      background: 'bg-green-50',
    }
  }

  if (
    ['in_review', 'in_progress', 'in-progress', 'processing'].includes(
      normalizedStatus
    )
  ) {
    return {
      label: 'En revisión',
      description:
        'Tu solicitud está siendo revisada por el equipo de atención.',
      icon: Clock,
      color: 'text-blue-700',
      background: 'bg-blue-50',
    }
  }

  return {
    label: 'Pendiente',
    description:
      'Tu solicitud fue recibida y está pendiente de revisión.',
    icon: Clock,
    color: 'text-amber-700',
    background: 'bg-amber-50',
  }
}

function getMessageText(message) {
  return message?.message || message?.text || ''
}

function getRemainingTime(deadline) {
  if (!deadline) return ''

  const difference = deadline.getTime() - Date.now()

  if (difference <= 0) return 'Plazo vencido'

  const hours = Math.floor(difference / (1000 * 60 * 60))
  const minutes = Math.floor(
    (difference % (1000 * 60 * 60)) / (1000 * 60)
  )

  if (hours > 0) {
    return `${hours} h ${minutes} min restantes`
  }

  return `${minutes} minutos restantes`
}

function SupportTrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState('')
  const [email, setEmail] = useState('')
  const [request, setRequest] = useState(null)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [reply, setReply] = useState('')
  const [replyError, setReplyError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  function saveRequests(updatedRequests) {
    localStorage.setItem(
      SUPPORT_STORAGE_KEY,
      JSON.stringify(updatedRequests)
    )
  }

  function handleSearch(event) {
    event.preventDefault()

    setError('')
    setRequest(null)
    setSearched(false)
    setReply('')
    setReplyError('')
    setSuccessMessage('')

    const normalizedNumber = trackingNumber.trim().toUpperCase()
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedNumber || !normalizedEmail) {
      setError(
        'Ingresa tu número de seguimiento y correo electrónico.'
      )
      return
    }

    try {
      const storedRequests = JSON.parse(
        localStorage.getItem(SUPPORT_STORAGE_KEY) || '[]'
      )

      const requests = Array.isArray(storedRequests)
        ? storedRequests
        : []

      const foundIndex = requests.findIndex((item) => {
        return (
          String(item.trackingNumber || '').toUpperCase() ===
            normalizedNumber &&
          String(item.email || '').trim().toLowerCase() ===
            normalizedEmail
        )
      })

      setSearched(true)

      if (foundIndex === -1) {
        setError(
          'No encontramos una solicitud con esos datos. Verifica el número de seguimiento y el correo electrónico.'
        )
        return
      }

      let foundRequest = requests[foundIndex]

      // Cierre provisional al consultar una solicitud cuyo plazo venció.
      if (
        foundRequest.status === 'answered' &&
        !isReplyWindowOpen(foundRequest)
      ) {
        foundRequest = {
          ...foundRequest,
          status: 'closed',
          closedAt: new Date().toISOString(),
          closeReason: 'reply_deadline_expired',
          updatedAt: new Date().toISOString(),
        }

        requests[foundIndex] = foundRequest
        saveRequests(requests)
      }

      setRequest(foundRequest)
    } catch (storageError) {
      console.error(
        'Error al consultar la solicitud:',
        storageError
      )

      setError(
        'No fue posible consultar la solicitud. Inténtalo nuevamente.'
      )
    }
  }

  function handleReplySubmit(event) {
    event.preventDefault()

    setReplyError('')
    setSuccessMessage('')

    if (!request) return

    if (request.status === 'closed') {
      setReplyError(
        'Esta solicitud está cerrada y ya no admite nuevas contestaciones.'
      )
      return
    }

    if (!isReplyWindowOpen(request)) {
      setReplyError(
        'El plazo de 24 horas para contestar ha vencido.'
      )
      return
    }

    if (!reply.trim()) {
      setReplyError('Escribe tu contestación antes de enviarla.')
      return
    }

    try {
      const storedRequests = JSON.parse(
        localStorage.getItem(SUPPORT_STORAGE_KEY) || '[]'
      )

      const requests = Array.isArray(storedRequests)
        ? storedRequests
        : []

      const requestIndex = requests.findIndex(
        (item) => item.id === request.id
      )

      if (requestIndex === -1) {
        setReplyError(
          'No encontramos la solicitud. Vuelve a consultarla.'
        )
        return
      }

      const currentRequest = requests[requestIndex]

      // Volvemos a comprobar el estado y el plazo antes de guardar.
      if (
        currentRequest.status !== 'answered' ||
        !isReplyWindowOpen(currentRequest)
      ) {
        setReplyError(
          'El plazo para contestar terminó o la solicitud fue cerrada.'
        )

        setRequest(currentRequest)
        return
      }

      const newMessage = {
        id: `message-${Date.now()}`,
        role: 'user',
        author: 'Solicitante',
        message: reply.trim(),
        createdAt: new Date().toISOString(),
      }

      const updatedRequest = {
        ...currentRequest,
        responses: [
          ...getResponses(currentRequest),
          newMessage,
        ],
        status: 'in_review',
        replyDeadline: null,
        lastUserReplyAt: newMessage.createdAt,
        updatedAt: newMessage.createdAt,
      }

      requests[requestIndex] = updatedRequest

      saveRequests(requests)

      setRequest(updatedRequest)
      setReply('')
      setSuccessMessage(
        'Tu contestación fue registrada correctamente. El equipo de atención revisará tu mensaje.'
      )
    } catch (storageError) {
      console.error(
        'Error al registrar la contestación:',
        storageError
      )

      setReplyError(
        'No fue posible registrar tu contestación. Inténtalo nuevamente.'
      )
    }
  }

  const statusInfo = request
    ? getStatusInfo(request.status)
    : null

  const StatusIcon = statusInfo?.icon
  const responses = getResponses(request)
  const deadline = request ? getReplyDeadline(request) : null
  const canReply = request
    ? isReplyWindowOpen(request)
    : false

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-purple-700"
        >
          <ArrowLeft size={18} />
          Volver al inicio
        </Link>

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
            <TicketCheck size={28} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Consultar estado de mi solicitud
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Ingresa los datos de tu comprobante para consultar el
            estado y continuar la conversación con el equipo de
            atención cuando esté disponible.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <form onSubmit={handleSearch} className="space-y-5">
            <div>
              <label
                htmlFor="trackingNumber"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Número de seguimiento
              </label>

              <input
                id="trackingNumber"
                type="text"
                value={trackingNumber}
                onChange={(event) =>
                  setTrackingNumber(event.target.value)
                }
                placeholder="Ej. MG-2026-000002"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm uppercase text-slate-900 outline-none transition placeholder:normal-case placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                autoComplete="off"
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Correo electrónico
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                autoComplete="email"
                required
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
            >
              <Search size={18} />
              Consultar solicitud
            </button>
          </form>
        </section>

        {request && statusInfo && (
          <section className="mt-6 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Número de seguimiento
                  </p>

                  <h2 className="mt-1 break-all text-xl font-bold text-slate-900 sm:text-2xl">
                    {request.trackingNumber}
                  </h2>
                </div>

                <div
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${statusInfo.background} ${statusInfo.color}`}
                >
                  <StatusIcon size={17} />
                  {statusInfo.label}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <div className="flex items-start gap-3">
                  <FileText size={19} className="mt-0.5 text-slate-400" />

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {request.subject || 'Solicitud de asistencia'}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Ingresada el {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-sm leading-6 text-slate-600">
                    {statusInfo.description}
                  </p>
                </div>

                {request.status === 'answered' && canReply && deadline && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                    <Clock
                      size={20}
                      className="mt-0.5 shrink-0 text-green-700"
                    />

                    <div>
                      <p className="text-sm font-semibold text-green-800">
                        Puedes contestar esta solicitud
                      </p>

                      <p className="mt-1 text-sm text-green-700">
                        {getRemainingTime(deadline)}.
                      </p>

                      <p className="mt-1 text-xs text-green-700">
                        Plazo hasta: {formatDate(deadline)}
                      </p>
                    </div>
                  </div>
                )}

                {request.status === 'closed' && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
                    <LockKeyhole
                      size={20}
                      className="mt-0.5 shrink-0 text-slate-600"
                    />

                    <p className="text-sm leading-6 text-slate-700">
                      Esta solicitud está cerrada. Puedes consultar
                      el historial, pero ya no es posible enviar
                      nuevas contestaciones.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <MessageSquare size={21} className="text-purple-700" />

                <h3 className="text-lg font-bold text-slate-900">
                  Historial de la conversación
                </h3>
              </div>

              <div className="space-y-4">
                <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">
                      Tu solicitud
                    </p>

                    <span className="text-xs text-slate-500">
                      {formatDate(request.createdAt)}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {request.message || 'Solicitud registrada.'}
                  </p>
                </article>

                {responses.map((message, index) => {
                  const fromUser = isUserMessage(message)

                  return (
                    <article
                      key={message.id || index}
                      className={`rounded-xl border p-4 ${
                        fromUser
                          ? 'border-purple-100 bg-purple-50/60'
                          : 'border-green-100 bg-green-50/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            fromUser
                              ? 'text-purple-800'
                              : 'text-green-800'
                          }`}
                        >
                          {fromUser
                            ? 'Tu contestación'
                            : 'Respuesta del equipo de atención'}
                        </p>

                        <span className="text-xs text-slate-500">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {getMessageText(message) ||
                          'Mensaje registrado.'}
                      </p>
                    </article>
                  )
                })}
              </div>

              {responses.length === 0 && (
                <div className="mt-4 rounded-xl bg-slate-50 px-4 py-6 text-center">
                  <Clock size={25} className="mx-auto mb-3 text-slate-400" />

                  <p className="text-sm font-medium text-slate-700">
                    Aún no hay respuestas
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Cuando el equipo de atención responda, podrás
                    consultar aquí la información.
                  </p>
                </div>
              )}
            </div>

            {canReply && (
              <div className="rounded-2xl border border-purple-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    Contestar al equipo de atención
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Puedes enviar una nueva contestación dentro del
                    plazo indicado. El equipo recibirá tu mensaje y
                    continuará revisando tu solicitud.
                  </p>
                </div>

                <form onSubmit={handleReplySubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reply"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Tu contestación
                    </label>

                    <textarea
                      id="reply"
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      rows={5}
                      maxLength={3000}
                      placeholder="Escribe aquí tu contestación..."
                      className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                      required
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {reply.length}/3000 caracteres
                    </p>
                  </div>

                  {replyError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      <AlertCircle
                        size={19}
                        className="mt-0.5 shrink-0"
                      />

                      <p>{replyError}</p>
                    </div>
                  )}

                  {successMessage && (
                    <div
                      role="status"
                      className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
                    >
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0"
                      />

                      <p>{successMessage}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={18} />
                    Enviar contestación
                  </button>

                  <p className="text-xs leading-5 text-slate-500">
                    Al enviar tu contestación, la solicitud volverá
                    al equipo de atención para continuar su revisión.
                  </p>
                </form>
              </div>
            )}

            {request.status === 'in_review' && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
                <div className="flex items-start gap-3">
                  <Clock
                    size={20}
                    className="mt-0.5 shrink-0 text-blue-700"
                  />

                  <div>
                    <p className="text-sm font-semibold text-blue-900">
                      Tu contestación está en revisión
                    </p>

                    <p className="mt-1 text-sm leading-6 text-blue-800">
                      El equipo de atención recibió tu mensaje.
                      Podrás continuar la conversación cuando recibas
                      una nueva respuesta.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {request.status === 'pending' && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm leading-6 text-amber-800">
                  Tu solicitud está pendiente de revisión. Podrás
                  contestar cuando el equipo de atención envíe su
                  primera respuesta.
                </p>
              </div>
            )}
          </section>
        )}

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-amber-700"
            />

            <p className="text-xs leading-5 text-amber-800 sm:text-sm">
              Esta consulta utiliza información provisional almacenada
              en este navegador. El plazo de 24 horas y el cierre
              automático todavía no están protegidos por el servidor.
              Para habilitar conversaciones seguras entre dispositivos
              será necesario integrar el sistema con el servidor.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SupportTrackingPage
