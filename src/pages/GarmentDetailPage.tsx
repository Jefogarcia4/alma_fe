import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { Check, ChevronRight, Leaf, Minus, Plus, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { catalogApi } from '@/api/endpoints'
import type { GarmentSummary } from '@/api/types'
import { GarmentCard } from '@/components/catalog/GarmentCard'
import { Badge, ConditionBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { GarmentImage } from '@/components/ui/GarmentImage'
import { discountPercent, formatPrice } from '@/lib/format'
import { useCartStore } from '@/stores/cartStore'

export function GarmentDetailPage() {
  const { slug = '' } = useParams()
  const [activePhoto, setActivePhoto] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)
  const add = useCartStore((s) => s.add)

  const { data: garment, isLoading, error, refetch } = useQuery({
    queryKey: ['garment', slug],
    queryFn: () => catalogApi.getBySlug(slug),
    enabled: Boolean(slug),
  })

  const { data: related } = useQuery({
    queryKey: ['related', slug],
    queryFn: () => catalogApi.getRelated(slug, 4),
    enabled: Boolean(slug),
  })

  // Al cambiar de prenda hay que reiniciar galería y cantidad.
  useEffect(() => {
    setActivePhoto(0)
    setQuantity(1)
    setJustAdded(false)
  }, [slug])

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24">
        <ErrorState message={getErrorMessage(error, 'No pudimos cargar esta prenda.')} onRetry={() => refetch()} />
      </div>
    )
  }

  if (isLoading || !garment) {
    return (
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-10">
        <Skeleton className="aspect-[3/4] w-full" />
        <div className="space-y-4 pt-8">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-13 w-full" />
        </div>
      </div>
    )
  }

  const discount = discountPercent(garment.price, garment.compareAtPrice)
  const isPurchasable = garment.status === 'Available' && garment.stockQuantity > 0
  const photos = garment.photos

  function addToCart() {
    if (!garment) return

    // El carrito trabaja con el resumen; se arma desde el detalle.
    const summary: GarmentSummary = {
      id: garment.id,
      name: garment.name,
      slug: garment.slug,
      price: garment.price,
      compareAtPrice: garment.compareAtPrice,
      condition: garment.condition,
      status: garment.status,
      stockQuantity: garment.stockQuantity,
      categoryName: garment.categoryName,
      categorySlug: garment.categorySlug,
      sizeName: garment.sizeName,
      brand: garment.brand,
      color: garment.color,
      isFeatured: garment.isFeatured,
      primaryPhotoUrl: photos.find((p) => p.isPrimary)?.url ?? photos[0]?.url ?? null,
    }

    add(summary, quantity)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 2000)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <nav aria-label="Ruta de navegación" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
        <Link to="/" className="hover:text-ink-800">
          Inicio
        </Link>
        <ChevronRight className="size-3" aria-hidden />
        <Link to="/catalogo" className="hover:text-ink-800">
          Catálogo
        </Link>
        <ChevronRight className="size-3" aria-hidden />
        <Link to={`/catalogo?category=${garment.categorySlug}`} className="hover:text-ink-800">
          {garment.categoryName}
        </Link>
        <ChevronRight className="size-3" aria-hidden />
        <span className="text-ink-700">{garment.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* ------------------------------------------------------- galería */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          {photos.length > 1 && (
            <div className="flex gap-3 sm:flex-col" role="tablist" aria-label="Fotos de la prenda">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activePhoto}
                  aria-label={`Foto ${index + 1} de ${photos.length}`}
                  onClick={() => setActivePhoto(index)}
                  className={clsx(
                    'size-18 shrink-0 overflow-hidden rounded-[var(--radius-card)] border-2 transition-all duration-200 sm:size-20',
                    index === activePhoto
                      ? 'border-ink-900'
                      : 'border-transparent opacity-60 hover:opacity-100',
                  )}
                >
                  <GarmentImage src={photo.url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 overflow-hidden rounded-[var(--radius-card)] bg-cream-200">
            <GarmentImage
              src={photos[activePhoto]?.url}
              alt={photos[activePhoto]?.altText ?? garment.name}
              loading="eager"
              fetchPriority="high"
              className="aspect-[3/4] w-full object-cover"
            />

            <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
              <ConditionBadge condition={garment.condition} />
              {discount && <Badge tone="ink">−{discount}%</Badge>}
            </div>

            {!isPurchasable && (
              <div className="absolute inset-0 flex items-center justify-center bg-cream-100/50">
                <span className="eyebrow rounded-full bg-ink-900/85 px-5 py-2.5 text-cream-100">
                  {garment.status === 'Reserved' ? 'Apartada' : 'Vendida'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* --------------------------------------------------------- ficha */}
        <div className="lg:pt-4">
          <p className="eyebrow mb-3 text-ink-500">
            {garment.brand ? `${garment.brand} · ` : ''}
            {garment.categoryName}
          </p>

          <h1 className="text-4xl leading-tight sm:text-5xl">{garment.name}</h1>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-display)] text-3xl text-ink-900">
              {formatPrice(garment.price)}
            </span>
            {garment.compareAtPrice && (
              <span className="text-base text-ink-500 line-through">
                {formatPrice(garment.compareAtPrice)}
              </span>
            )}
          </div>

          {garment.description && (
            <p className="mt-7 text-base leading-relaxed text-ink-600">{garment.description}</p>
          )}

          {garment.condition === 'Used' && garment.conditionNotes && (
            <div className="mt-6 flex gap-3 rounded-[var(--radius-card)] border border-sage-300/60 bg-sage-100/50 px-4 py-4">
              <Leaf className="mt-0.5 size-4 shrink-0 text-sage-700" aria-hidden />
              <div>
                <p className="eyebrow mb-1 text-sage-700">Estado de la prenda</p>
                <p className="text-sm leading-relaxed text-ink-600">{garment.conditionNotes}</p>
              </div>
            </div>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-ink-800/8 py-6 text-sm">
            <div>
              <dt className="eyebrow text-ink-500">Talla</dt>
              <dd className="mt-1 text-ink-800">{garment.sizeName}</dd>
            </div>
            {garment.color && (
              <div>
                <dt className="eyebrow text-ink-500">Color</dt>
                <dd className="mt-1 text-ink-800">{garment.color}</dd>
              </div>
            )}
            {garment.material && (
              <div>
                <dt className="eyebrow text-ink-500">Material</dt>
                <dd className="mt-1 text-ink-800">{garment.material}</dd>
              </div>
            )}
            <div>
              <dt className="eyebrow text-ink-500">Disponibles</dt>
              <dd className="mt-1 text-ink-800">
                {isPurchasable
                  ? garment.stockQuantity === 1
                    ? 'Pieza única'
                    : `${garment.stockQuantity} unidades`
                  : 'Agotada'}
              </dd>
            </div>
          </dl>

          {isPurchasable ? (
            <div className="mt-8 space-y-4">
              {garment.stockQuantity > 1 && (
                <div className="flex items-center gap-4">
                  <span className="eyebrow text-ink-500">Cantidad</span>
                  <div className="flex items-center rounded-full border border-ink-800/15">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Quitar una unidad"
                      className="flex size-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                    >
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <span className="w-9 text-center text-sm tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(garment.stockQuantity, q + 1))}
                      disabled={quantity >= garment.stockQuantity}
                      aria-label="Añadir una unidad"
                      className="flex size-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 disabled:opacity-30"
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              )}

              <Button
                size="lg"
                className="w-full"
                onClick={addToCart}
                leftIcon={justAdded ? <Check className="size-4" aria-hidden /> : undefined}
              >
                {justAdded ? 'Añadida a la bolsa' : 'Añadir a la bolsa'}
              </Button>
            </div>
          ) : (
            <div className="mt-8 rounded-[var(--radius-card)] border border-ink-800/12 bg-cream-200/50 px-5 py-5 text-center">
              <p className="text-sm text-ink-600">
                Esta prenda ya encontró dueño. Casi todas son piezas únicas.
              </p>
              <Link
                to={`/catalogo?category=${garment.categorySlug}`}
                className="eyebrow mt-3 inline-block border-b border-blush-400 pb-0.5 text-blush-600 hover:text-blush-700"
              >
                Ver más de {garment.categoryName}
              </Link>
            </div>
          )}

          <ul className="mt-8 space-y-3 text-sm text-ink-500">
            <li className="flex items-center gap-2.5">
              <Truck className="size-4 shrink-0 text-ink-500" aria-hidden />
              Envío gratis en compras desde {formatPrice(200000)}
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 shrink-0 text-ink-500" aria-hidden />
              Prendas revisadas y descritas con honestidad
            </li>
          </ul>
        </div>
      </div>

      {related && related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-3xl">También te puede gustar</h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((item) => (
              <GarmentCard key={item.id} garment={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
