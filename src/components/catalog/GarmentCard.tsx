import clsx from 'clsx'
import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { GarmentSummary } from '@/api/types'
import { Badge, ConditionBadge } from '@/components/ui/Badge'
import { GarmentImage } from '@/components/ui/GarmentImage'
import { discountPercent, formatPrice } from '@/lib/format'
import { useCartStore } from '@/stores/cartStore'

export function GarmentCard({ garment, priority = false }: { garment: GarmentSummary; priority?: boolean }) {
  const add = useCartStore((s) => s.add)
  const discount = discountPercent(garment.price, garment.compareAtPrice)
  const isSoldOut = garment.status !== 'Available' || garment.stockQuantity === 0

  return (
    <article className="group relative flex flex-col">
      <Link
        to={`/prenda/${garment.slug}`}
        className="relative block overflow-hidden rounded-[var(--radius-card)] bg-cream-200"
      >
        <div className="aspect-[3/4] w-full overflow-hidden">
          <GarmentImage
            src={garment.primaryPhotoUrl}
            alt={garment.name}
            loading={priority ? 'eager' : 'lazy'}
            className={clsx(
              'size-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-out-soft)]',
              'group-hover:scale-[1.04]',
              isSoldOut && 'opacity-55 saturate-50',
            )}
          />
        </div>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <ConditionBadge condition={garment.condition} />
          {discount && !isSoldOut && <Badge tone="ink">−{discount}%</Badge>}
        </div>

        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream-100/45">
            <span className="eyebrow rounded-full bg-ink-900/85 px-4 py-2 text-cream-100">
              {garment.status === 'Reserved' ? 'Apartada' : 'Vendida'}
            </span>
          </div>
        )}

        {/* Añadir al carrito sin salir del listado. Sólo aparece al pasar el ratón. */}
        {!isSoldOut && (
          <button
            type="button"
            aria-label={`Añadir ${garment.name} a la bolsa`}
            onClick={(event) => {
              event.preventDefault()
              add(garment)
            }}
            className={clsx(
              'absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-full',
              'bg-cream-50/95 text-ink-800 shadow-[var(--shadow-soft)] backdrop-blur-sm',
              'translate-y-2 opacity-0 transition-all duration-300 [transition-timing-function:var(--ease-out-soft)]',
              'hover:bg-ink-900 hover:text-cream-100',
              'group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100',
            )}
          >
            <ShoppingBag className="size-4" aria-hidden />
          </button>
        )}
      </Link>

      <div className="mt-3.5 flex flex-col gap-1">
        <p className="eyebrow text-ink-500">
          {garment.categoryName} · Talla {garment.sizeName}
        </p>

        <h3 className="text-lg leading-snug">
          <Link to={`/prenda/${garment.slug}`} className="transition-colors hover:text-blush-600">
            {garment.name}
          </Link>
        </h3>

        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="text-sm font-medium text-ink-800">{formatPrice(garment.price)}</span>
          {garment.compareAtPrice && (
            <span className="text-xs text-ink-500 line-through">
              {formatPrice(garment.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
