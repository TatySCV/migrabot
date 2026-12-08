
export const initialNodes = [
  {
    id: 'start-1',
    type: 'input',
    position: { x: 100, y: 180 },
    data: {
      label: 'Inicio de conversación',
    },
  },
  {
    id: 'question-1',
    type: 'default',
    position: { x: 400, y: 160 },
    data: {
      label: 'Pregunta: ¿Qué necesitas consultar?',
      alternatives: [
        {
          id: 'alternative-general',
          label: 'Consulta general',
        },
        {
          id: 'alternative-assistance',
          label: 'Necesita asistencia',
        },
      ],
    },
  },
  {
    id: 'answer-1',
    type: 'output',
    position: { x: 760, y: 50 },
    data: {
      label: 'Respuesta: Información general',
    },
  },
  {
    id: 'condition-1',
    type: 'default',
    position: { x: 760, y: 300 },
    data: {
      label: 'Condición: ¿Requiere atención?',
      conditions: [
        { id: 'condition-yes', label: 'Sí' },
        { id: 'condition-no', label: 'No' },
      ],
    },
  },
]

export const initialEdges = [
  {
    id: 'edge-start-question',
    source: 'start-1',
    target: 'question-1',
    animated: true,
  },
  {
    id: 'edge-question-answer',
    source: 'question-1',
    sourceHandle: 'alternative-general',
    target: 'answer-1',
    label: 'Consulta general',
  },
  {
    id: 'edge-question-condition',
    source: 'question-1',
    sourceHandle: 'alternative-assistance',
    target: 'condition-1',
    label: 'Necesita asistencia',
  },
]
