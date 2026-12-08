
export function validateFlow(nodes, edges) {
  const errors = []
  const warnings = []

  const startNode = nodes.find((node) => node.type === 'start')

  if (!startNode) {
    errors.push({
      type: 'error',
      nodeId: null,
      message: 'El flujo no tiene un nodo de inicio.',
    })

    return { errors, warnings, isValid: false }
  }

  // 1. Comprobar que el inicio tenga una conexión de salida
  const startEdges = edges.filter(
    (edge) => edge.source === startNode.id
  )

  if (startEdges.length === 0) {
    errors.push({
      type: 'error',
      nodeId: startNode.id,
      message: 'El nodo de inicio no está conectado a ningún nodo.',
    })
  }

  // 2. Comprobar nodos y sus conexiones
  nodes.forEach((node) => {
    const incomingEdges = edges.filter(
      (edge) => edge.target === node.id
    )

    const outgoingEdges = edges.filter(
      (edge) => edge.source === node.id
    )

    if (node.type !== 'start' && incomingEdges.length === 0) {
      warnings.push({
        type: 'warning',
        nodeId: node.id,
        message: `El nodo "${node.data.label}" no tiene una conexión de entrada.`,
      })
    }

    // Preguntas
    if (node.type === 'question') {
      const alternatives = node.data.alternatives || []

      if (alternatives.length === 0) {
        errors.push({
          type: 'error',
          nodeId: node.id,
          message: `La pregunta "${node.data.label}" no tiene alternativas.`,
        })
      }

      alternatives.forEach((alternative) => {
        const alternativeEdges = outgoingEdges.filter(
          (edge) => edge.sourceHandle === alternative.id
        )

        if (alternativeEdges.length === 0) {
          errors.push({
            type: 'error',
            nodeId: node.id,
            message: `La alternativa "${alternative.label}" no tiene un destino conectado.`,
          })
        }
      })
    }

    // Condiciones
    if (node.type === 'condition') {
      const conditions = node.data.conditions || []

      if (conditions.length === 0) {
        errors.push({
          type: 'error',
          nodeId: node.id,
          message: `La condición "${node.data.label}" no tiene salidas.`,
        })
      }

      conditions.forEach((condition) => {
        const conditionEdges = outgoingEdges.filter(
          (edge) => edge.sourceHandle === condition.id
        )

        if (conditionEdges.length === 0) {
          errors.push({
            type: 'error',
            nodeId: node.id,
            message: `La salida "${condition.label}" de la condición "${node.data.label}" no tiene destino.`,
          })
        }
      })
    }

    // Nodos aislados
    if (
      node.type !== 'start' &&
      incomingEdges.length === 0 &&
      outgoingEdges.length === 0
    ) {
      warnings.push({
        type: 'warning',
        nodeId: node.id,
        message: `El nodo "${node.data.label}" está aislado.`,
      })
    }
  })

  // 3. Comprobar qué nodos son alcanzables desde el inicio
  const reachableNodes = new Set([startNode.id])
  const queue = [startNode.id]

  while (queue.length > 0) {
    const currentNodeId = queue.shift()

    const nextEdges = edges.filter(
      (edge) => edge.source === currentNodeId
    )

    nextEdges.forEach((edge) => {
      if (!reachableNodes.has(edge.target)) {
        reachableNodes.add(edge.target)
        queue.push(edge.target)
      }
    })
  }

  nodes.forEach((node) => {
    if (!reachableNodes.has(node.id)) {
      warnings.push({
        type: 'warning',
        nodeId: node.id,
        message: `El nodo "${node.data.label}" no es alcanzable desde el inicio.`,
      })
    }
  })

  return {
    errors,
    warnings,
    isValid: errors.length === 0,
  }
}
