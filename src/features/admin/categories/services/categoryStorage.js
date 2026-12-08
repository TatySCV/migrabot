
const STORAGE_KEY = 'migrabot_categories_v1'

export const initialCategories = [
  {
    id: 'category-documentacion',
    name: 'Documentación',
    description: 'Orientación sobre documentos y trámites migratorios.',
    active: true,
    flowId: 'documentacion-migratoria',
  },
]

function normalizeCategory(category) {
  // Compatibilidad con las categorías guardadas anteriormente.
  if (
    category.id === 'category-documentacion' &&
    !category.flowId
  ) {
    return {
      ...category,
      flowId: 'documentacion-migratoria',
    }
  }

  return {
    ...category,
    flowId: category.flowId ?? null,
  }
}

export function getCategories() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        const normalized = parsed.map(normalizeCategory)

        // Conservamos los datos y guardamos la nueva estructura.
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(normalized)
        )

        return normalized
      }
    }
  } catch (error) {
    console.error('Error al recuperar categorías:', error)
  }

  return initialCategories
}

export function saveCategories(categories) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(categories)
    )

    return true
  } catch (error) {
    console.error('Error al guardar categorías:', error)
    return false
  }
}
