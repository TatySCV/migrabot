
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, FolderOpen } from 'lucide-react'

import AdminLayout from '../components/AdminLayout'
import { getFlows } from '../flows/services/flowStorage'

const STORAGE_KEY = 'migrabot_categories_v1'

const initialCategories = [
  {
    id: 'category-documentacion',
    name: 'Documentación',
    description: 'Orientación sobre documentos y trámites migratorios.',
    active: true,
  },
]

function getInitialCategories() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Error al recuperar categorías:', error)
  }

  return initialCategories
}

function Categories() {
  const [categories, setCategories] = useState(getInitialCategories)
  const [flows, setFlows] = useState(() => getFlows())
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
  }, [categories])

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
    })

    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const name = formData.name.trim()
    const description = formData.description.trim()

    if (!name) return

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === name.toLowerCase() &&
        category.id !== editingId
    )

    if (duplicate) {
      window.alert('Ya existe una categoría con ese nombre.')
      return
    }

    if (editingId) {
      setCategories((current) =>
        current.map((category) =>
          category.id === editingId
            ? { ...category, name, description }
            : category
        )
      )
    } else {
      setCategories((current) => [
        ...current,
        {
          id: `category-${Date.now()}`,
          name,
          description,
          active: true,
        },
      ])
    }

    resetForm()
  }

  const handleEdit = (category) => {
    setEditingId(category.id)

    setFormData({
      name: category.name,
      description: category.description,
    })

    setIsFormOpen(true)
  }

  const handleToggleActive = (category) => {
    setCategories((current) =>
      current.map((item) =>
        item.id === category.id
          ? { ...item, active: !item.active }
          : item
      )
    )
  }

  const handleDelete = (category) => {
    const isInUse = flows.some(
      (flow) =>
        flow.category?.toLowerCase() === category.name.toLowerCase()
    )

    if (isInUse) {
      window.alert(
        'No puedes eliminar esta categoría porque está asociada a uno o más flujos.'
      )
      return
    }

    const confirmed = window.confirm(
      `¿Estás seguro de eliminar la categoría "${category.name}"?`
    )

    if (!confirmed) return

    setCategories((current) =>
      current.filter((item) => item.id !== category.id)
    )
  }

  const refreshFlows = () => {
    setFlows(getFlows())
  }

  useEffect(() => {
    refreshFlows()
  }, [])

  return (
    <AdminLayout>
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-primary">
              Categorías
            </h1>

            <p className="mt-1 text-sm text-text-muted">
              Organiza los flujos conversacionales de Migrabot.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm()
              setIsFormOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light"
          >
            <Plus size={18} />
            Nueva categoría
          </button>
        </div>

        {isFormOpen && (
          <div className="rounded-xl border border-border bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-primary">
                {editingId ? 'Editar categoría' : 'Nueva categoría'}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-text-muted hover:bg-background"
                aria-label="Cerrar formulario"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Nombre de la categoría
                </label>

                <input
                  id="category-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ej. Documentación"
                  required
                  maxLength={80}
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Descripción
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe brevemente esta categoría."
                  rows={3}
                  maxLength={250}
                  className="w-full resize-y rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text hover:bg-background"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-light"
                >
                  {editingId ? 'Guardar cambios' : 'Crear categoría'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-border bg-background text-text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Categoría</th>
                  <th className="px-5 py-4 font-medium">Descripción</th>
                  <th className="px-5 py-4 font-medium">Flujos asociados</th>
                  <th className="px-5 py-4 font-medium">Estado</th>
                  <th className="px-5 py-4 text-right font-medium">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {categories.map((category) => {
                  const associatedFlows = flows.filter(
                    (flow) =>
                      flow.category?.toLowerCase() ===
                      category.name.toLowerCase()
                  ).length

                  return (
                    <tr key={category.id} className="hover:bg-background/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-50 p-2 text-primary">
                            <FolderOpen size={19} />
                          </div>

                          <span className="font-semibold text-primary">
                            {category.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-text-muted">
                        {category.description || 'Sin descripción'}
                      </td>

                      <td className="px-5 py-4 text-text">
                        {associatedFlows}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(category)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            category.active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {category.active ? 'Activa' : 'Inactiva'}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(category)}
                            title="Editar categoría"
                            className="rounded-lg p-2 text-text-muted hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(category)}
                            title="Eliminar categoría"
                            className="rounded-lg p-2 text-text-muted hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {categories.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-text-muted"
                    >
                      Todavía no hay categorías creadas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AdminLayout>
  )
}

export default Categories
