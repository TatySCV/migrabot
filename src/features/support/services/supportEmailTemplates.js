const APP_NAME = 'Migrabot'

function formatDate(date) {
  return new Date(date).toLocaleString('es-CL', {
    dateStyle: 'long',
    timeStyle: 'short',
  })
}

export function buildRequestConfirmationEmail(request) {
  const trackingUrl = `${window.location.origin}${import.meta.env.BASE_URL}consultar-solicitud`

  return {
    to: request.email,
    subject: `Migrabot: recibimos tu solicitud ${request.trackingNumber}`,
    text: `
Hola ${request.name}:

Hemos recibido correctamente tu solicitud de asistencia.

Número de seguimiento: ${request.trackingNumber}
Asunto: ${request.subject}
Fecha de ingreso: ${formatDate(request.createdAt)}

Puedes consultar el estado de tu solicitud ingresando tu número de seguimiento y correo electrónico en:

${trackingUrl}

Conserva este número para futuras consultas.

Este correo es una plantilla de demostración. La notificación real se habilitará al integrar el servicio de correo.

Saludos,
${APP_NAME}
    `.trim(),
  }
}

export function buildRequestResponseEmail(request, response) {
  const trackingUrl = `${window.location.origin}${import.meta.env.BASE_URL}consultar-solicitud`

  return {
    to: request.email,
    subject: `Migrabot: respuesta a tu solicitud ${request.trackingNumber}`,
    text: `
Hola ${request.name}:

El equipo de atención ha respondido tu solicitud.

Número de seguimiento: ${request.trackingNumber}
Asunto: ${request.subject}
Estado: Respondida

Respuesta:

${response.message}

Puedes consultar el estado y el historial de tu solicitud en:

${trackingUrl}

Saludos,
${APP_NAME}
    `.trim(),
  }
}