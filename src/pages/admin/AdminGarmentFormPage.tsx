import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { ArrowLeft, ImagePlus, Loader2, Star, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { CreateGarmentRequest, GarmentCondition, GarmentStatus } from '@/api/types'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { InlineAlert, Skeleton } from '@/components/ui/Feedback'

const emptyForm: CreateGarmentRequest = {
  name: '',
  description: '',
  price: 0,
  compareAtPrice: null,
  categoryId: '',
  sizeId: '',
  condition: 'Used',
  conditionNotes: '',
  brand: '',
  color: '',
  material: '',
  stockQuantity: 1,
  isFeatured: false,
}

export function AdminGarmentFormPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<CreateGarmentRequest>(emptyForm)
  const [status, setStatus] = useState<GarmentStatus>('Draft')
  const [formError, setFormError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminApi.listCategories,
  })

  const { data: sizes } = useQuery({
    queryKey: ['admin', 'sizes'],
    queryFn: adminApi.listSizes,
  })

  const { data: garment, isLoading } = useQuery({
    queryKey: ['admin', 'garment', id],
    queryFn: () => adminApi.getGarment(id!),
    enabled: isEditing,
  })

  // Rellena el formulario cuando llega la prenda que se está editando.
  useEffect(() => {
    if (!garment) return

    setForm({
      name: garment.name,
      description: garment.description ?? '',
      price: garment.price,
      compareAtPrice: garment.compareAtPrice,
      categoryId: garment.categoryId,
      sizeId: garment.sizeId,
      condition: garment.condition,
      conditionNotes: garment.conditionNotes ?? '',
      brand: garment.brand ?? '',
      color: garment.color ?? '',
      material: garment.material ?? '',
      stockQuantity: garment.stockQuantity,
      isFeatured: garment.isFeatured,
    })
    setStatus(garment.status)
  }, [garment])

  // Preselecciona la primera categoría y talla al crear, para no dejar selects vacíos.
  useEffect(() => {
    if (isEditing) return

    setForm((prev) => ({
      ...prev,
      categoryId: prev.categoryId || (categories?.[0]?.id ?? ''),
      sizeId: prev.sizeId || (sizes?.[0]?.id ?? ''),
    }))
  }, [categories, sizes, isEditing])

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        description: form.description || null,
        conditionNotes: form.conditionNotes || null,
        brand: form.brand || null,
        color: form.color || null,
        material: form.material || null,
        compareAtPrice: form.compareAtPrice || null,
      }

      return isEditing
        ? adminApi.updateGarment(id!, { ...payload, status })
        : adminApi.createGarment(payload)
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })

      // Tras crear se pasa a la edición para poder subir fotos enseguida.
      if (!isEditing) {
        navigate(`/admin/prendas/${saved.id}`, { replace: true })
      }
    },
    onError: (err) => setFormError(getErrorMessage(err, 'No se pudo guardar la prenda.')),
  })

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => adminApi.uploadPhotos(id!, files),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'garment', id] }),
    onError: (err) => setFormError(getErrorMessage(err, 'No se pudieron subir las fotos.')),
  })

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: string) => adminApi.deletePhoto(id!, photoId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'garment', id] }),
  })

  const primaryPhotoMutation = useMutation({
    mutationFn: (photoId: string) => adminApi.setPrimaryPhoto(id!, photoId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'garment', id] }),
  })

  function set<K extends keyof CreateGarmentRequest>(key: K, value: CreateGarmentRequest[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormError(null)
  }

  function handleFiles(fileList: FileList | null) {
    if (!fileList?.length || !id) return
    uploadMutation.mutate(Array.from(fileList))
  }

  const hasPhotos = (garment?.photos.length ?? 0) > 0
  const canPublish = hasPhotos

  if (isEditing && isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-3">
        <Link
          to="/admin/prendas"
          className="eyebrow inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Volver a prendas
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl">{isEditing ? 'Editar prenda' : 'Nueva prenda'}</h1>
          {isEditing && <StatusBadge status={status} />}
        </div>
      </header>

      {formError && <InlineAlert>{formError}</InlineAlert>}

      {/* ------------------------------------------------------------ fotos */}
      {isEditing ? (
        <section className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
          <h2 className="mb-1 text-xl">Fotos</h2>
          <p className="mb-5 text-sm text-ink-500">
            La primera foto es la portada del catálogo. Se guardan en Azure Blob Storage.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {garment?.photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-cream-200"
              >
                <img src={photo.url} alt={photo.altText ?? ''} className="size-full object-cover" />

                {photo.isPrimary && (
                  <span className="eyebrow absolute left-2 top-2 rounded-full bg-ink-900/85 px-2 py-1 text-cream-100">
                    Portada
                  </span>
                )}

                <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                  {!photo.isPrimary && (
                    <button
                      type="button"
                      onClick={() => primaryPhotoMutation.mutate(photo.id)}
                      aria-label="Marcar como portada"
                      className="flex size-8 items-center justify-center rounded-full bg-cream-50/95 text-ink-700 hover:bg-brass-300"
                    >
                      <Star className="size-3.5" aria-hidden />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deletePhotoMutation.mutate(photo.id)}
                    aria-label="Eliminar foto"
                    className="flex size-8 items-center justify-center rounded-full bg-cream-50/95 text-ink-700 hover:bg-blush-300"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            ))}

            {/* Zona de arrastre + selector de archivos. */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                handleFiles(e.dataTransfer.files)
              }}
              disabled={uploadMutation.isPending}
              className={clsx(
                'flex aspect-square flex-col items-center justify-center gap-2 rounded-[var(--radius-card)]',
                'border-2 border-dashed text-ink-500 transition-colors',
                isDragging
                  ? 'border-blush-500 bg-blush-50 text-blush-600'
                  : 'border-ink-800/20 hover:border-blush-400 hover:text-blush-600',
              )}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="size-6 animate-spin" aria-hidden />
              ) : (
                <ImagePlus className="size-6" aria-hidden />
              )}
              <span className="eyebrow">{uploadMutation.isPending ? 'Subiendo' : 'Añadir'}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              hidden
              onChange={(e) => {
                handleFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </div>

          {!hasPhotos && (
            <p className="mt-4 text-xs text-blush-700">
              Necesitas al menos una foto para poder publicar la prenda.
            </p>
          )}
        </section>
      ) : (
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-ink-800/12 bg-cream-200/40 px-5 py-4 text-sm text-ink-600">
          <Upload className="size-4 shrink-0" aria-hidden />
          Guarda la prenda primero y después podrás subirle las fotos.
        </div>
      )}

      {/* ------------------------------------------------------- formulario */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveMutation.mutate()
        }}
        className="space-y-8"
      >
        <section className="space-y-5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
          <h2 className="text-xl">Datos de la prenda</h2>

          <Input
            label="Nombre"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Vestido midi de lino crudo"
            required
          />

          <Textarea
            label="Descripción"
            value={form.description ?? ''}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Cuenta de dónde viene, cómo cae, con qué combina…"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Categoría"
              value={form.categoryId}
              onChange={(e) => set('categoryId', e.target.value)}
              required
            >
              {categories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>

            <Select
              label="Talla"
              value={form.sizeId}
              onChange={(e) => set('sizeId', e.target.value)}
              required
            >
              {sizes?.map((size) => (
                <option key={size.id} value={size.id}>
                  {size.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Marca"
              value={form.brand ?? ''}
              onChange={(e) => set('brand', e.target.value)}
            />
            <Input
              label="Color"
              value={form.color ?? ''}
              onChange={(e) => set('color', e.target.value)}
            />
            <Input
              label="Material"
              value={form.material ?? ''}
              onChange={(e) => set('material', e.target.value)}
            />
          </div>
        </section>

        <section className="space-y-5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
          <h2 className="text-xl">Tipo y estado</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Tipo"
              value={form.condition}
              onChange={(e) => set('condition', e.target.value as GarmentCondition)}
            >
              <option value="New">Nueva</option>
              <option value="Used">Segunda mano</option>
            </Select>

            {isEditing && (
              <Select
                label="Publicación"
                value={status}
                onChange={(e) => setStatus(e.target.value as GarmentStatus)}
                hint={!canPublish ? 'Sube una foto para poder publicar.' : undefined}
              >
                <option value="Draft">Borrador</option>
                <option value="Available" disabled={!canPublish}>
                  Publicada
                </option>
                <option value="Reserved">Apartada</option>
                <option value="Sold">Vendida</option>
                <option value="Archived">Archivada</option>
              </Select>
            )}
          </div>

          {form.condition === 'Used' && (
            <Textarea
              label="Notas del estado"
              value={form.conditionNotes ?? ''}
              onChange={(e) => set('conditionNotes', e.target.value)}
              placeholder="Sin manchas ni roturas; leve desgaste en el puño derecho."
              hint="Se muestra al cliente en la ficha. Sé honesta: evita devoluciones."
            />
          )}
        </section>

        <section className="space-y-5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
          <h2 className="text-xl">Precio y stock</h2>

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Precio"
              type="number"
              min={0}
              step={1000}
              value={form.price || ''}
              onChange={(e) => set('price', Number(e.target.value))}
              required
            />
            <Input
              label="Precio tachado"
              type="number"
              min={0}
              step={1000}
              value={form.compareAtPrice ?? ''}
              onChange={(e) => set('compareAtPrice', e.target.value ? Number(e.target.value) : null)}
              hint="Opcional, para mostrar rebaja."
            />
            <Input
              label="Stock"
              type="number"
              min={0}
              max={999}
              value={form.stockQuantity}
              onChange={(e) => set('stockQuantity', Number(e.target.value))}
              hint={form.condition === 'Used' ? 'Las usadas suelen ser pieza única.' : undefined}
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-600">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => set('isFeatured', e.target.checked)}
              className="size-4 accent-[var(--color-blush-500)]"
            />
            Destacar en la portada
          </label>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" isLoading={saveMutation.isPending}>
            {isEditing ? 'Guardar cambios' : 'Crear prenda'}
          </Button>
          <Link to="/admin/prendas" className={buttonStyles('secondary', 'lg')}>
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
