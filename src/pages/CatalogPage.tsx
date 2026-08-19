import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { catalogApi } from '@/api/endpoints'
import type { CatalogFilters, CatalogSort, GarmentCondition } from '@/api/types'
import { FilterPanel } from '@/components/catalog/FilterPanel'
import { GarmentCard } from '@/components/catalog/GarmentCard'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, GarmentCardSkeleton } from '@/components/ui/Feedback'
import { getErrorMessage } from '@/api/client'

const sortOptions: { value: CatalogSort; label: string }[] = [
  { value: 'Newest', label: 'Más recientes' },
  { value: 'PriceAscending', label: 'Precio: menor a mayor' },
  { value: 'PriceDescending', label: 'Precio: mayor a menor' },
  { value: 'NameAscending', label: 'Nombre A–Z' },
]

const PAGE_SIZE = 12

/** La URL es la fuente de verdad de los filtros: así se pueden compartir y usar atrás/adelante. */
function parseFilters(params: URLSearchParams): CatalogFilters {
  const sizes = params.get('sizes')

  return {
    search: params.get('search') ?? undefined,
    category: params.get('category') ?? undefined,
    sizes: sizes ? sizes.split(',').filter(Boolean) : undefined,
    condition: (params.get('condition') as GarmentCondition | null) ?? undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    onlyAvailable: params.get('onlyAvailable') === 'true' ? true : undefined,
    sort: (params.get('sort') as CatalogSort | null) ?? 'Newest',
    page: params.get('page') ? Number(params.get('page')) : 1,
    pageSize: PAGE_SIZE,
  }
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)

  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const updateFilters = useCallback(
    (patch: Partial<CatalogFilters>) => {
      const next = new URLSearchParams(searchParams)

      for (const [key, value] of Object.entries(patch)) {
        const isEmpty =
          value == null || value === '' || value === false || (Array.isArray(value) && !value.length)

        if (isEmpty) {
          next.delete(key)
        } else {
          next.set(key, Array.isArray(value) ? value.join(',') : String(value))
        }
      }

      // pageSize es constante; no ensucia la URL.
      next.delete('pageSize')
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const { data: facets } = useQuery({ queryKey: ['facets'], queryFn: catalogApi.getFacets })

  const {
    data: results,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['catalog', filters],
    queryFn: () => catalogApi.search(filters),

    // Mantiene la cuadrícula anterior mientras llega la nueva página: sin parpadeo.
    placeholderData: keepPreviousData,
  })

  function goToPage(page: number) {
    updateFilters({ page })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageTitle = filters.search
    ? `Resultados para «${filters.search}»`
    : filters.condition === 'Used'
      ? 'Segunda mano'
      : filters.condition === 'New'
        ? 'Prendas nuevas'
        : 'Catálogo'

  const filterPanel = facets && (
    <FilterPanel
      facets={facets}
      filters={filters}
      onChange={updateFilters}
      onClear={() => setSearchParams(new URLSearchParams(), { replace: true })}
    />
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      {/* Sin cabecera visible: la cuadrícula arranca a la altura de los filtros. El h1
          se mantiene sólo para lectores de pantalla y buscadores. */}
      <h1 className="sr-only">{pageTitle}</h1>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          {/* Se despega justo por debajo de la cabecera fija (cinta + fila del logo). */}
          <div className="sticky top-44">{filterPanel}</div>
        </aside>

        <div>
          <div className="mb-7 flex flex-wrap items-center gap-3 border-b border-ink-800/8 pb-5">
            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-ink-800/20 px-4 py-2.5 text-sm font-semibold text-ink-700 lg:hidden"
            >
              <SlidersHorizontal className="size-3.5" aria-hidden />
              Filtros
            </button>

            {/* El recuento vive aquí en vez de en una cabecera aparte, para no abrir
                un hueco por encima de la cuadrícula. */}
            {results && (
              <p className="hidden text-sm text-ink-600 lg:block">
                {results.totalCount === 0
                  ? 'Sin resultados'
                  : `${results.totalCount} ${results.totalCount === 1 ? 'prenda' : 'prendas'}`}
                {filters.search && (
                  <span className="text-ink-500"> para «{filters.search}»</span>
                )}
              </p>
            )}

            <div className="ml-auto flex items-center gap-2.5">
              <label htmlFor="sort" className="eyebrow hidden text-ink-500 sm:block">
                Ordenar
              </label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value as CatalogSort, page: 1 })}
                className="h-10 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm text-ink-700 focus:border-blush-400 focus:outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <GarmentCardSkeleton key={i} />
              ))}
            </div>
          ) : results && results.items.length === 0 ? (
            <EmptyState
              title="No encontramos nada con esos filtros"
              description="Prueba a quitar alguno o mira todo el catálogo; entran prendas nuevas cada semana."
              action={
                <Button
                  variant="secondary"
                  onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
                >
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <>
              <div
                className={clsxTransition(isFetching)}
                aria-busy={isFetching}
              >
                {results?.items.map((garment, index) => (
                  <GarmentCard key={garment.id} garment={garment} priority={index < 3} />
                ))}
              </div>

              {results && results.totalPages > 1 && (
                <nav
                  className="mt-16 flex items-center justify-center gap-2"
                  aria-label="Paginación del catálogo"
                >
                  <button
                    type="button"
                    onClick={() => goToPage(results.page - 1)}
                    disabled={!results.hasPrevious}
                    aria-label="Página anterior"
                    className="flex size-10 items-center justify-center rounded-full border border-ink-800/15 text-ink-700 transition-colors hover:border-ink-800/40 disabled:opacity-30 disabled:hover:border-ink-800/15"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>

                  {Array.from({ length: results.totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => goToPage(page)}
                      aria-current={page === results.page ? 'page' : undefined}
                      className={
                        page === results.page
                          ? 'size-10 rounded-full bg-ink-900 text-sm text-cream-100'
                          : 'size-10 rounded-full text-sm text-ink-600 transition-colors hover:bg-cream-200'
                      }
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToPage(results.page + 1)}
                    disabled={!results.hasNext}
                    aria-label="Página siguiente"
                    className="flex size-10 items-center justify-center rounded-full border border-ink-800/15 text-ink-700 transition-colors hover:border-ink-800/40 disabled:opacity-30 disabled:hover:border-ink-800/15"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Filtros a pantalla completa en móvil. */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar filtros"
            onClick={() => setIsMobileFiltersOpen(false)}
            className="absolute inset-0 bg-ink-900/35"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros"
            className="absolute inset-y-0 left-0 flex w-full max-w-xs flex-col bg-cream-100"
          >
            <header className="flex items-center justify-between border-b border-ink-800/10 px-5 py-4">
              <h2 className="text-xl">Filtros</h2>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                aria-label="Cerrar"
                className="flex size-9 items-center justify-center rounded-full text-ink-600 hover:bg-cream-200"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">{filterPanel}</div>

            <div className="border-t border-ink-800/10 p-5">
              <Button className="w-full" onClick={() => setIsMobileFiltersOpen(false)}>
                Ver {results?.totalCount ?? 0} resultados
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Atenúa la cuadrícula mientras se refresca en segundo plano. */
function clsxTransition(isFetching: boolean) {
  return [
    'grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3',
    'transition-opacity duration-300',
    isFetching ? 'opacity-55' : 'opacity-100',
  ].join(' ')
}
