import { useMutation } from '@tanstack/react-query'
import clsx from 'clsx'
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { sellApi } from '@/api/endpoints'
import type { SellLotAudience, SellLotCondition } from '@/api/types'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { formatPrice } from '@/lib/format'
import {
  MAX_PHOTOS_PER_LOT,
  pricePerGarment,
  type DraftLot,
  type DraftLotErrors,
} from '@/lib/sellDraft'
import { sellAudienceLabels, sellConditionLabels } from '@/lib/sellLabels'

interface SellLotCardProps {
  lot: DraftLot
  index: number
  errors: DraftLotErrors
  canRemove: boolean
  onChange: (patch: Partial<DraftLot>) => void
  onRemove: () => void
}

export function SellLotCard({
  lot,
  index,
  errors,
  canRemove,
  onChange,
  onRemove,
}: SellLotCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const remainingSlots = MAX_PHOTOS_PER_LOT - lot.photos.length

  // Las fotos se suben en cuanto se eligen: así el envío final sólo manda JSON y
  // quien vende ve enseguida si una imagen pesaba demasiado.
  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => sellApi.uploadPhotos(files),
    onSuccess: (uploaded) => onChange({ photos: [...lot.photos, ...uploaded] }),
    onError: (error) => setUploadError(getErrorMessage(error, 'No pudimos subir esas fotos.')),
  })

  function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return

    setUploadError(null)
    const files = Array.from(fileList)

    if (files.length > remainingSlots) {
      setUploadError(`Puedes añadir ${remainingSlots} foto(s) más a este lote.`)
      return
    }

    uploadMutation.mutate(files)
  }

  const price = Number(lot.askingPrice)
  const quantity = Number(lot.quantity)
  const unitPrice = pricePerGarment(price, quantity)

  return (
    <article className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5 sm:p-6">
      <header className="mb-5 flex items-center justify-between gap-4">
        <h3 className="flex items-center gap-3 text-lg">
          <span className="flex size-8 items-center justify-center rounded-full bg-ink-900 text-sm font-semibold tabular-nums text-cream-50">
            {index + 1}
          </span>
          {lot.title.trim() || 'Lote sin describir'}
        </h3>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1.5 rounded-[var(--radius-pill)] px-3 py-1.5 text-xs font-semibold text-ink-500 transition-colors hover:bg-blush-50 hover:text-blush-700"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Quitar
          </button>
        )}
      </header>

      <div className="space-y-5">
        {/* ------------------------------------------------------- fotos */}
        <div className="flex flex-col gap-1.5">
          <span className="eyebrow text-ink-600">Fotos del lote</span>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {lot.photos.map((photo, photoIndex) => (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-cream-200"
              >
                <img src={photo.url} alt="" className="size-full object-cover" />

                {photoIndex === 0 && (
                  <span className="eyebrow absolute left-1.5 top-1.5 rounded-full bg-ink-900/85 px-2 py-1 text-[0.5625rem] text-cream-100">
                    Portada
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onChange({ photos: lot.photos.filter((p) => p.id !== photo.id) })}
                  aria-label="Quitar esta foto"
                  className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-cream-50/95 text-ink-700 opacity-0 transition-opacity hover:bg-blush-300 focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </div>
            ))}

            {remainingSlots > 0 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setIsDragging(false)
                  handleFiles(event.dataTransfer.files)
                }}
                disabled={uploadMutation.isPending}
                className={clsx(
                  'flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[var(--radius-card)]',
                  'border-2 border-dashed text-ink-500 transition-colors',
                  isDragging
                    ? 'border-blush-500 bg-blush-50 text-blush-600'
                    : 'border-ink-800/20 hover:border-blush-400 hover:text-blush-600',
                )}
              >
                {uploadMutation.isPending ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                ) : (
                  <ImagePlus className="size-5" aria-hidden />
                )}
                <span className="eyebrow text-[0.5625rem]">
                  {uploadMutation.isPending ? 'Subiendo' : 'Añadir'}
                </span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              hidden
              onChange={(event) => {
                handleFiles(event.target.files)
                event.target.value = ''
              }}
            />
          </div>

          {errors.photos ? (
            <p className="text-xs text-blush-700" role="alert">
              {errors.photos}
            </p>
          ) : (
            <p className="text-xs text-ink-500">
              Hasta {MAX_PHOTOS_PER_LOT} fotos, máximo 8 MB cada una. Una general con todo el
              lote extendido y un par de detalles nos basta para valorarlo.
            </p>
          )}

          {uploadError && <InlineAlert>{uploadError}</InlineAlert>}
        </div>

        {/* -------------------------------------------------------- datos */}
        <Input
          label="¿Qué trae el lote?"
          value={lot.title}
          onChange={(event) => onChange({ title: event.target.value })}
          error={errors.title}
          placeholder="Blusas, jeans y chaquetas de dama"
          required
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Cantidad de prendas"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={lot.quantity}
            onChange={(event) => onChange({ quantity: event.target.value })}
            error={errors.quantity}
            placeholder="40"
            required
          />

          <Select
            label="Para quién"
            value={lot.audience}
            onChange={(event) => onChange({ audience: event.target.value as SellLotAudience })}
          >
            {Object.entries(sellAudienceLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          <Input
            label="Rango de tallas"
            value={lot.sizeRange}
            onChange={(event) => onChange({ sizeRange: event.target.value })}
            placeholder="S a L"
            hint="Opcional."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Estado general"
            value={lot.condition}
            onChange={(event) => onChange({ condition: event.target.value as SellLotCondition })}
          >
            {Object.entries(sellConditionLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          <Input
            label="Precio por todo el lote"
            type="number"
            inputMode="numeric"
            min={0}
            step={10000}
            value={lot.askingPrice}
            onChange={(event) => onChange({ askingPrice: event.target.value })}
            error={errors.askingPrice}
            hint={
              unitPrice
                ? `Te salen a ${formatPrice(unitPrice)} por prenda.`
                : 'Un solo valor por el paquete completo, en pesos.'
            }
            required
          />
        </div>

        <Textarea
          label="Cuéntanos algo más (opcional)"
          value={lot.description}
          onChange={(event) => onChange({ description: event.target.value })}
          placeholder="De dónde viene el saldo, qué marcas trae, si alguna prenda tiene detalle…"
          hint="Sé honesta con lo que trae: es lo que hace que el trato salga rápido."
        />
      </div>
    </article>
  )
}
