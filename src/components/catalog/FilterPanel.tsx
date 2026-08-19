import clsx from 'clsx'
import { ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import type { CatalogFacets, CatalogFilters, GarmentCondition, SizeGroup } from '@/api/types'
import { formatPrice } from '@/lib/format'

const sizeGroupLabels: Record<SizeGroup, string> = {
  Clothing: 'Ropa',
  Footwear: 'Calzado',
  OneSize: 'Talla única',
}

const conditions: { value: GarmentCondition; label: string }[] = [
  { value: 'New', label: 'Nuevas' },
  { value: 'Used', label: 'Segunda mano' },
]

interface FilterPanelProps {
  facets: CatalogFacets
  filters: CatalogFilters
  onChange: (patch: Partial<CatalogFilters>) => void
  onClear: () => void
}

/**
 * Sección plegable. Se abre por defecto y muestra un resumen de lo seleccionado
 * cuando está cerrada, para no perder de vista los filtros activos.
 */
function Section({
  title,
  summary,
  defaultOpen = true,
  children,
}: {
  title: string
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-ink-800/10 last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="group flex w-full items-center justify-between gap-3 py-4 text-left"
      >
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="eyebrow text-ink-700">{title}</span>
          {!isOpen && summary && (
            <span className="truncate text-xs font-medium text-blush-600">{summary}</span>
          )}
        </span>
        <ChevronDown
          className={clsx(
            'size-4 shrink-0 text-ink-500 transition-transform duration-300 group-hover:text-ink-800',
            isOpen && 'rotate-180',
          )}
          aria-hidden
        />
      </button>

      {/* Rejilla animada: transiciona la altura sin necesitar medirla en JS. */}
      <div
        className={clsx(
          'grid transition-all duration-300 [transition-timing-function:var(--ease-out-soft)]',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-5">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function FilterPanel({ facets, filters, onChange, onClear }: FilterPanelProps) {
  const selectedSizes = filters.sizes ?? []

  function toggleSize(slug: string) {
    const next = selectedSizes.includes(slug)
      ? selectedSizes.filter((s) => s !== slug)
      : [...selectedSizes, slug]

    onChange({ sizes: next, page: 1 })
  }

  // Agrupa las tallas para no mezclar "M" con "38" en la misma fila.
  const sizesByGroup = facets.sizes.reduce<Record<string, typeof facets.sizes>>((acc, size) => {
    ;(acc[size.group] ??= []).push(size)
    return acc
  }, {})

  const activeCategory = facets.categories.find((c) => c.slug === filters.category)
  const activeCondition = conditions.find((c) => c.value === filters.condition)

  const priceSummary =
    filters.minPrice != null || filters.maxPrice != null
      ? `${filters.minPrice != null ? formatPrice(filters.minPrice) : '—'} a ${
          filters.maxPrice != null ? formatPrice(filters.maxPrice) : '—'
        }`
      : undefined

  const activeCount =
    (filters.category ? 1 : 0) +
    (filters.condition ? 1 : 0) +
    selectedSizes.length +
    (filters.minPrice != null || filters.maxPrice != null ? 1 : 0) +
    (filters.onlyAvailable ? 1 : 0)

  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-1">
        <h2 className="text-lg">Filtros</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-blush-100 px-2.5 py-1 text-xs font-semibold text-blush-700 transition-colors hover:bg-blush-200"
          >
            <X className="size-3" aria-hidden />
            Limpiar ({activeCount})
          </button>
        )}
      </div>

      <Section title="Tipo" summary={activeCondition?.label}>
        <div className="flex flex-wrap gap-2">
          {conditions.map((condition) => {
            const isActive = filters.condition === condition.value

            return (
              <button
                key={condition.value}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  onChange({ condition: isActive ? undefined : condition.value, page: 1 })
                }
                className={clsx(
                  'rounded-[var(--radius-pill)] border px-4 py-2 text-xs font-semibold transition-all duration-200',
                  isActive
                    ? 'border-ink-900 bg-ink-900 text-cream-50'
                    : 'border-ink-800/15 bg-cream-50 text-ink-600 hover:border-ink-800/40 hover:text-ink-900',
                )}
              >
                {condition.label}
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Categoría" summary={activeCategory?.name}>
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => onChange({ category: undefined, page: 1 })}
              className={clsx(
                'w-full rounded-lg px-2 py-1.5 text-left text-sm transition-colors',
                !filters.category
                  ? 'bg-cream-200 font-semibold text-ink-900'
                  : 'text-ink-600 hover:bg-cream-200/60 hover:text-ink-900',
              )}
            >
              Todas
            </button>
          </li>

          {facets.categories.map((category) => {
            const isActive = filters.category === category.slug

            return (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ category: isActive ? undefined : category.slug, page: 1 })
                  }
                  className={clsx(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors',
                    isActive
                      ? 'bg-cream-200 font-semibold text-ink-900'
                      : 'text-ink-600 hover:bg-cream-200/60 hover:text-ink-900',
                  )}
                >
                  <span className="truncate">{category.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-ink-500">
                    {category.garmentCount}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section
        title="Talla"
        summary={selectedSizes.length ? `${selectedSizes.length} seleccionadas` : undefined}
      >
        <div className="space-y-4">
          {Object.entries(sizesByGroup).map(([group, sizes]) => (
            <div key={group}>
              <p className="mb-2 text-xs font-medium text-ink-500">
                {sizeGroupLabels[group as SizeGroup]}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((size) => {
                  const isActive = selectedSizes.includes(size.slug)

                  return (
                    <button
                      key={size.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => toggleSize(size.slug)}
                      className={clsx(
                        'min-w-10 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all duration-200',
                        isActive
                          ? 'border-ink-900 bg-ink-900 text-cream-50'
                          : 'border-ink-800/15 bg-cream-50 text-ink-600 hover:border-ink-800/40 hover:text-ink-900',
                      )}
                    >
                      {size.name}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Precio" summary={priceSummary} defaultOpen={false}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="min-price">
              Precio mínimo
            </label>
            <input
              id="min-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder={String(Math.floor(facets.minPrice))}
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChange({ minPrice: e.target.value ? Number(e.target.value) : undefined, page: 1 })
              }
              className="h-10 w-full rounded-lg border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-500 focus:outline-none"
            />
            <span className="text-ink-500">–</span>
            <label className="sr-only" htmlFor="max-price">
              Precio máximo
            </label>
            <input
              id="max-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder={String(Math.ceil(facets.maxPrice))}
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChange({ maxPrice: e.target.value ? Number(e.target.value) : undefined, page: 1 })
              }
              className="h-10 w-full rounded-lg border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-500 focus:outline-none"
            />
          </div>
          <p className="text-xs text-ink-500">
            El catálogo va de {formatPrice(facets.minPrice)} a {formatPrice(facets.maxPrice)}.
          </p>
        </div>
      </Section>

      <Section
        title="Disponibilidad"
        summary={filters.onlyAvailable ? 'Sin vendidas' : undefined}
        defaultOpen={false}
      >
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={filters.onlyAvailable ?? false}
            onChange={(e) => onChange({ onlyAvailable: e.target.checked || undefined, page: 1 })}
            className="size-4 accent-[var(--color-blush-500)]"
          />
          Ocultar vendidas
        </label>
      </Section>
    </div>
  )
}
