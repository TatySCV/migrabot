
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  MessageCircle,
  ExternalLink,
  AlertCircle,
  Headset,
  Send,
  Copy,
  TicketCheck,
} from 'lucide-react'

import { getFlows } from '../../admin/flows/services/flowStorage'

const SUPPORT_STORAGE_KEY = 'migrabot_support_requests_v1'
const COUNTER_STORAGE_KEY = 'migrabot_support_counter_v1'

function normalizeNodeType(node) {
  if (node.type === 'input') return 'start'
  if (node.type === 'output') return 'answer'

  if (node.type === 'default') {
    if (node.id === 'question-1') return 'question'
    if (node.id === 'condition-1') return 'condition'
  }

  return node.type
}

function getNodeLabel(node) {
  return node?.data?.label || 'Orientación'
}

function getNodeContent(node) {
  return node?.data?.content || ''
}

function getOutgoingEdge(edges, nodeId) {
  return edges.find((edge) => edge.source === nodeId) || null
}

function getOptionEdge(edges, node, option, index) {
  const exactEdge = edges.find(
    (edge) =>
      edge.source === node.id &&
      edge.sourceHandle === option.id
  )

  if (exactEdge) return exactEdge

  const legacyHandle = `alternative-${index}`

  return edges.find(
    (edge) =>
      edge.source === node.id &&
      edge.sourceHandle === legacyHandle
  ) || null
}

function getInitialSupportRequests() {
  try {
    const stored = localStorage.getItem(SUPPORT_STORAGE_KEY)
    const parsed = stored ? JSON.parse(stored) : []

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Error al recuperar solicitudes:', error)
    return []
  }
}

function generateTrackingNumber() {
  const year = new Date().getFullYear()
  const requests = getInitialSupportRequests()

  const currentYearNumbers = requests
    .map((request) => request.trackingNumber)
    .filter((number) =>
      typeof number === 'string' &&
      number.startsWith(`MG-${year}-`)
    )
    .map((number) => Number(number.split('-')[2]))
    .filter(Number.isFinite)

  const storedCounter = Number(
    localStorage.getItem(COUNTER_STORAGE_KEY)
  ) || 0

  const highestNumber = Math.max(
    storedCounter,
    ...currentYearNumbers,
    0
  )

  const nextNumber = highestNumber + 1

  localStorage.setItem(
    COUNTER_STORAGE_KEY,
    String(nextNumber)
  )

  return `MG-${year}-${String(nextNumber).padStart(6, '0')}`
}

function OrientationPage() {
  const { flowId } = useParams()

  const flow = useMemo(() => {
    return getFlows().find(
      (item) =>
        item.id === flowId &&
        item.status === 'published'
    )
  }, [flowId])

  const nodes = flow?.nodes || []
  const edges = flow?.edges || []

  const startNode = useMemo(
    () =>
      nodes.find(
        (node) => normalizeNodeType(node) === 'start'
      ),
    [nodes]
  )

  const [currentNodeId, setCurrentNodeId] = useState(null)
  const [messages, setMessages] = useState([])
  const [history, setHistory] = useState([])
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)

  const [showSupportForm, setShowSupportForm] = useState(false)
  const [supportSubmitted, setSupportSubmitted] = useState(false)
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    message: '',
  })

  const currentNode = nodes.find(
    (node) => node.id === currentNodeId
  )

  const currentNodeType = currentNode
    ? normalizeNodeType(currentNode)
    : null

  const addMessage = (message) => {
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `${Date.now()}-${Math.random()}`,
        ...message,
      },
    ])
  }

  const moveToNode = (nodeId) => {
    const nextNode = nodes.find(
      (node) => node.id === nodeId
    )

    if (!nextNode) {
      addMessage({
        type: 'bot',
        content: 'No fue posible continuar con esta orientación.',
      })
      setFinished(true)
      return
    }

    setCurrentNodeId(nextNode.id)

    const nextType = normalizeNodeType(nextNode)

    if (nextType === 'answer') {
      addMessage({
        type: 'bot',
        content:
          getNodeContent(nextNode) ||
          getNodeLabel(nextNode),
        sources: nextNode.data?.sources || [],
      })
    } else {
      addMessage({
        type: 'bot',
        content:
          getNodeContent(nextNode) ||
          getNodeLabel(nextNode),
      })
    }
  }

  const saveHistory = () => {
    setHistory((currentHistory) => [
      ...currentHistory,
      {
        currentNodeId,
        messages: [...messages],
        finished,
      },
    ])
  }

  const handleStart = () => {
    if (!startNode) return

    setStarted(true)

    addMessage({
      type: 'bot',
      content:
        getNodeContent(startNode) ||
        '¡Hola! Te acompañaré durante esta orientación. Selecciona una de las alternativas disponibles para continuar.',
    })

    const firstEdge = getOutgoingEdge(edges, startNode.id)

    if (!firstEdge) {
      setFinished(true)
      addMessage({
        type: 'bot',
        content:
          'Esta orientación todavía no tiene un recorrido configurado.',
      })
      return
    }

    moveToNode(firstEdge.target)
  }

  const handleOption = (option, index) => {
    if (!currentNode || finished) return

    const edge = getOptionEdge(
      edges,
      currentNode,
      option,
      index
    )

    saveHistory()

    addMessage({
      type: 'user',
      content: option.label,
    })

    if (!edge) {
      addMessage({
        type: 'bot',
        content:
          'No hay una continuación configurada para esta alternativa. Puedes volver al paso anterior o solicitar asistencia.',
      })
      setFinished(true)
      return
    }

    moveToNode(edge.target)
  }

  const handleContinue = () => {
    if (!currentNode) return

    const edge = getOutgoingEdge(edges, currentNode.id)

    if (!edge) {
      saveHistory()
      setFinished(true)
      addMessage({
        type: 'bot',
        content: 'Has llegado al final de esta orientación.',
      })
      return
    }

    saveHistory()
    moveToNode(edge.target)
  }

  const handleBack = () => {
    if (history.length === 0) return

    const previousState = history[history.length - 1]

    setCurrentNodeId(previousState.currentNodeId)
    setMessages(previousState.messages)
    setFinished(previousState.finished)
    setHistory((currentHistory) => currentHistory.slice(0, -1))
    setShowSupportForm(false)
  }

  const handleRestart = () => {
    setCurrentNodeId(null)
    setMessages([])
    setHistory([])
    setStarted(false)
    setFinished(false)
    setShowSupportForm(false)
    setSupportSubmitted(false)
    setSubmittedRequest(null)
    setSupportForm({
      name: '',
      email: '',
      message: '',
    })
  }

  const handleSupportFormChange = (event) => {
    const { name, value } = event.target

    setSupportForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSupportSubmit = (event) => {
    event.preventDefault()

    const name = supportForm.name.trim()
    const email = supportForm.email.trim()
    const message = supportForm.message.trim()

    if (!name || !email || !message) return

    try {
      const currentRequests = getInitialSupportRequests()
      const trackingNumber = generateTrackingNumber()
      const now = new Date().toISOString()

      const newRequest = {
        id: `request-${Date.now()}`,
        trackingNumber,
        name,
        email,
        subject: `Asistencia: ${flow.name}`,
        message: [
          `Orientación seleccionada: ${flow.name}`,
          `Identificador del flujo: ${flow.id}`,
          '',
          'Consulta de la persona:',
          message,
        ].join('\n'),
        status: 'pending',
        assignedTo: '',
        createdAt: now,
        updatedAt: now,
        responses: [],
      }

      localStorage.setItem(
        SUPPORT_STORAGE_KEY,
        JSON.stringify([...currentRequests, newRequest])
      )

      setSubmittedRequest(newRequest)
      setSupportSubmitted(true)
      setShowSupportForm(false)
    } catch (error) {
      console.error('Error al registrar solicitud:', error)

      window.alert(
        'No fue posible registrar tu solicitud. Inténtalo nuevamente.'
      )
    }
  }

  const handleCopyTrackingNumber = async () => {
    if (!submittedRequest?.trackingNumber) return

    try {
      await navigator.clipboard.writeText(
        submittedRequest.trackingNumber
      )

      window.alert('Número de seguimiento copiado.')
    } catch {
      window.alert(
        `Tu número de seguimiento es: ${submittedRequest.trackingNumber}`
      )
    }
  }

  const options = useMemo(() => {
    if (!currentNode) return []

    if (currentNodeType === 'question') {
      return (currentNode.data?.alternatives || []).map(
        (alternative, index) => ({
          id:
            typeof alternative === 'string'
              ? `alternative-${index}`
              : alternative.id,
          label:
            typeof alternative === 'string'
              ? alternative
              : alternative.label,
        })
      )
    }

    if (currentNodeType === 'condition') {
      return (currentNode.data?.conditions || []).map(
        (condition) => ({
          id: condition.id,
          label: condition.label,
        })
      )
    }

    return []
  }, [currentNode, currentNodeType])

  if (!flow) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <AlertCircle size={42} className="mx-auto text-amber-500" />

          <h1 className="mt-5 text-2xl font-bold text-primary">
            Orientación no disponible
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-text-muted">
            Esta orientación no existe, no está publicada o ya no se encuentra disponible.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
        </div>
      </main>
    )
  }

  if (!startNode) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <AlertCircle size={42} className="mx-auto text-amber-500" />

          <h1 className="mt-5 text-2xl font-bold text-primary">
            Orientación en preparación
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-text-muted">
            Esta orientación todavía no tiene un nodo de inicio configurado.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-muted transition hover:text-primary"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Volver al inicio</span>
          </Link>

          <div className="flex items-center gap-2 text-primary">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <MessageCircle size={19} />
            </div>
            <span className="text-sm font-bold">Migrabot</span>
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary transition hover:bg-background sm:text-sm"
          >
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-secondary-dark">
            Orientación migratoria
          </span>

          <h1 className="mt-2 text-2xl font-bold text-primary sm:text-3xl">
            {flow.name}
          </h1>

          {flow.description && (
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
              {flow.description}
            </p>
          )}
        </div>

        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-border bg-white px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MessageCircle size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-primary">
                Asistente de orientación
              </p>
              <p className="text-xs text-text-muted">
                Selecciona una alternativa para continuar
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs text-text-muted">Disponible</span>
            </div>
          </div>

          <div className="min-h-[350px] space-y-5 bg-slate-50 p-4 sm:p-6">
            {!started && (
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-border bg-white p-4 shadow-sm sm:max-w-[80%]">
                  <p className="text-sm leading-relaxed text-slate-700">
                    ¡Hola! Bienvenido/a a esta orientación. Te guiaré paso a paso mediante alternativas para que encuentres la información que necesitas.
                  </p>
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl p-4 shadow-sm sm:max-w-[80%] ${
                    message.type === 'user'
                      ? 'rounded-tr-sm bg-primary text-white'
                      : 'rounded-tl-sm border border-border bg-white text-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </p>

                  {message.sources?.length > 0 && (
                    <div className="mt-4 border-t border-purple-100 pt-3">
                      <p className="mb-2 text-xs font-semibold text-primary">
                        Fuentes de información
                      </p>

                      <div className="space-y-2">
                        {message.sources.map((source, index) => {
                          const sourceUrl = source.url || source.href

                          return (
                            <div
                              key={`${source.name || source.title || 'source'}-${index}`}
                              className="text-xs"
                            >
                              {sourceUrl ? (
                                <a
                                  href={sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-primary underline hover:opacity-80"
                                >
                                  {source.name || source.title || 'Consultar fuente'}
                                  <ExternalLink size={12} />
                                </a>
                              ) : (
                                <p className="text-text-muted">
                                  • {source.name || source.title || 'Fuente asociada'}
                                </p>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {finished && (
              <div className="flex justify-start">
                <div className="flex max-w-[90%] items-start gap-2 rounded-2xl rounded-tl-sm border border-green-200 bg-green-50 p-4 text-green-800 shadow-sm">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                  <p className="text-sm leading-relaxed">
                    Has finalizado esta orientación.
                  </p>
                </div>
              </div>
            )}

            {supportSubmitted && submittedRequest && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-green-900 shadow-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={20} />
                  <p className="font-semibold">
                    ¡Tu solicitud fue registrada!
                  </p>
                </div>

                <p className="mt-2 text-sm leading-relaxed">
                  Conserva tu número de seguimiento para consultar el estado de tu solicitud.
                </p>

                <div className="mt-4 rounded-xl border border-green-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Número de seguimiento
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xl font-bold tracking-wide text-primary">
                      {submittedRequest.trackingNumber}
                    </p>

                    <button
                      type="button"
                      onClick={handleCopyTrackingNumber}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary hover:bg-background"
                    >
                      <Copy size={14} />
                      Copiar
                    </button>
                  </div>
                </div>

                <Link
                  to="/consultar-solicitud"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline"
                >
                  Consultar estado de mi solicitud
                  <ArrowRight size={16} />
                </Link>

                <p className="mt-3 text-xs leading-relaxed text-green-800">
                  Este número es provisional y se genera en este navegador. La numeración definitiva y las notificaciones por correo se habilitarán al conectar el sistema con el servidor.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-5 border-t border-border bg-white p-4 sm:p-6">
            {!started ? (
              <button
                type="button"
                onClick={handleStart}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Comenzar orientación
                <ArrowRight size={18} />
              </button>
            ) : (
              <>
                {(currentNodeType === 'question' ||
                  currentNodeType === 'condition') &&
                  !finished && (
                    <div>
                      <p className="mb-3 text-sm font-semibold text-primary">
                        {currentNodeType === 'question'
                          ? 'Selecciona una alternativa'
                          : 'Selecciona una opción'}
                      </p>

                      {options.length > 0 ? (
                        <div className="grid gap-2">
                          {options.map((option, index) => (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => handleOption(option, index)}
                              className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3 text-left text-sm font-medium text-primary transition hover:border-primary hover:bg-primary/5"
                            >
                              <span>{option.label}</span>
                              <ArrowRight size={17} className="shrink-0" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                          Este nodo no tiene alternativas configuradas.
                        </p>
                      )}
                    </div>
                  )}

                {currentNodeType === 'answer' && !finished && (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Continuar
                    <ArrowRight size={18} />
                  </button>
                )}

                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold text-primary transition hover:bg-background"
                  >
                    <ArrowLeft size={17} />
                    Volver al paso anterior
                  </button>
                )}

                {!supportSubmitted && (
                  <div className="border-t border-border pt-4">
                    {!showSupportForm ? (
                      <button
                        type="button"
                        onClick={() => setShowSupportForm(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition hover:bg-primary/5"
                      >
                        <Headset size={18} />
                        ¿Necesitas más ayuda? Solicitar asistencia
                      </button>
                    ) : (
                      <form
                        onSubmit={handleSupportSubmit}
                        className="space-y-4 rounded-xl border border-border bg-background p-4"
                      >
                        <div>
                          <h3 className="font-semibold text-primary">
                            Solicitar asistencia
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-text-muted">
                            Completa tus datos y cuéntanos qué necesitas. Tu consulta quedará registrada para su revisión.
                          </p>
                        </div>

                        <div>
                          <label htmlFor="support-name" className="mb-1.5 block text-sm font-medium text-text">
                            Nombre completo
                          </label>
                          <input
                            id="support-name"
                            name="name"
                            value={supportForm.name}
                            onChange={handleSupportFormChange}
                            required
                            maxLength={120}
                            autoComplete="name"
                            className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm outline-none focus:border-primary"
                            placeholder="Tu nombre"
                          />
                        </div>

                        <div>
                          <label htmlFor="support-email" className="mb-1.5 block text-sm font-medium text-text">
                            Correo electrónico
                          </label>
                          <input
                            id="support-email"
                            name="email"
                            type="email"
                            value={supportForm.email}
                            onChange={handleSupportFormChange}
                            required
                            maxLength={254}
                            autoComplete="email"
                            className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm outline-none focus:border-primary"
                            placeholder="nombre@correo.com"
                          />
                        </div>

                        <div>
                          <label htmlFor="support-message" className="mb-1.5 block text-sm font-medium text-text">
                            ¿En qué podemos ayudarte?
                          </label>
                          <textarea
                            id="support-message"
                            name="message"
                            value={supportForm.message}
                            onChange={handleSupportFormChange}
                            required
                            maxLength={3000}
                            rows={4}
                            className="w-full resize-y rounded-lg border border-border bg-white px-3 py-3 text-sm outline-none focus:border-primary"
                            placeholder="Describe brevemente tu consulta..."
                          />
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => setShowSupportForm(false)}
                            className="rounded-lg border border-border px-4 py-3 text-sm font-medium text-text-muted hover:bg-white"
                          >
                            Cancelar
                          </button>

                          <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                          >
                            <Send size={16} />
                            Enviar solicitud
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {finished && (
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary px-5 py-3.5 text-sm font-semibold text-primary transition hover:bg-primary/5"
                  >
                    <RotateCcw size={17} />
                    Volver a comenzar
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        <p className="mt-5 text-center text-xs leading-relaxed text-text-muted">
          Esta orientación entrega información sobre el procedimiento seleccionado.
          Si necesitas asistencia adicional, puedes registrar una solicitud.
        </p>
      </div>
    </main>
  )
}

export default OrientationPage
