
import { initialFlows } from '../data/flows'
import { initialNodes, initialEdges } from '../data/initialFlow'
import { getCategories } from '../../categories/services/categoryStorage'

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

function normalizeFlow(flow, categories) {
  // Conservamos la asociación que ya tenga el flujo.
  if (flow.categoryId) {
    return flow
  }

  // Migramos los flujos antiguos que utilizaban el nombre
  // de la categoría como referencia.
  const matchingCategory = categories.find(
    (category) =>
      category.name.toLowerCase() ===
      flow.category?.toLowerCase()
  )

  return {
    ...flow,
    categoryId: matchingCategory?.id ?? null,
  }
}

export function getFlows() {
  try {
    const storedFlows = localStorage.getItem(STORAGE_KEY)

    if (storedFlows) {
      const parsedFlows = JSON.parse(storedFlows)

      if (Array.isArray(parsedFlows)) {
        const categories = getCategories()

        const normalizedFlows = parsedFlows.map((flow) =>
          normalizeFlow(flow, categories)
        )

        // Guardamos la estructura actualizada.
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(normalizedFlows)
        )

        return normalizedFlows
      }
    }
  } catch (error) {
    console.error('Error al recuperar los flujos:', error)
  }

  return getDefaultFlows()
}

export function saveFlows(flows) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(flows)
    )

    return true
  } catch (error) {
    console.error('Error al guardar los flujos:', error)
    return false
  }
}
