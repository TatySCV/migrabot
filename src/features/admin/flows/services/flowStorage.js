
import { initialFlows } from '../data/flows'
import { initialNodes, initialEdges } from '../data/initialFlow'

const STORAGE_KEY = 'migrabot_flows_v1'

function cloneData(data) {
  return JSON.parse(JSON.stringify(data))
}

function getDefaultFlows() {
  return initialFlows.map((flow) => ({
    ...flow,
    nodes: cloneData(initialNodes),
    edges: cloneData(initialEdges),
    versions: [],
  }))
}

export function getFlows() {
  try {
    const storedFlows = localStorage.getItem(STORAGE_KEY)

    if (storedFlows) {
      const parsedFlows = JSON.parse(storedFlows)

      if (Array.isArray(parsedFlows)) {
        return parsedFlows
      }
    }
  } catch (error) {
    console.error('Error al recuperar los flujos:', error)
  }

  return getDefaultFlows()
}

export function saveFlows(flows) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flows))
    return true
  } catch (error) {
    console.error('Error al guardar los flujos:', error)
    return false
  }
}
