import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { GarmentCondition } from '@/api/types'
import { ConditionBadge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatPrice } from '@/lib/format'

export function AdminGarmentsPage() {
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [condition, setCondition] = useState<GarmentCondition | ''>('')
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'garments', { search, condition, page }],
    queryFn: () =>
      adminApi.listGarments({
        search: search || undefined,
        condition: condition || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: keepPreviousData,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteGarment(id),
    onSuccess: () => {
      setPendingDelete(null)
      queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-blush-600">Inventario</p>
          <h1 className="text-4xl">Prendas</h1>
        </div>

        <Link to="/admin/prendas/nueva" className={buttonStyles()}>
          <Plus className="size-4" aria-hidden />
          Nueva prenda
        </Link>
      </header>

      <div className="flex flex-wrap gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
            setPage(1)
          }}
          className="relative flex-1 sm:max-w-xs"
          role="search"
        >
          <label htmlFor="admin-search" className="sr-only">
            Buscar prendas
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <input
            id="admin-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar por nombre o marca"
            className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
          />
        </form>

        <select
          value={condition}
          onChange={(e) => {
            setCondition(e.target.value as GarmentCondition | '')
            setPage(1)
          }}
          aria-label="Filtrar por tipo"
          className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-400 focus:outline-none"
        >
          <option value="">Todos los tipos</option>
          <option value="New">Nuevas</option>
          <option value="Used">Segunda mano</option>
        </select>
      </div>

      {deleteMutation.isError && (
        <InlineAlert>{getErrorMessage(deleteMutation.error, 'No se pudo eliminar la prenda.')}</InlineAlert>
      )}

      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <EmptyState
          title="Todavía no hay prendas"
          description="Crea la primera y súbele fotos para poder publicarla en la tienda."
          action={
            <Link to="/admin/prendas/nueva" className={buttonStyles()}>
              Nueva prenda
            </Link>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50">
            <ul className="divide-y divide-ink-800/8">
              {data?.items.map((garment) => (
                <li key={garment.id} className="flex items-center gap-4 px-4 py-4">
                  <Link
                    to={`/admin/prendas/${garment.id}`}
                    className="size-16 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200"
                  >
                    {garment.primaryPhotoUrl ? (
                      <img
                        src={garment.primaryPhotoUrl}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="surface-hatch size-full" />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/admin/prendas/${garment.id}`}
                      className="line-clamp-1 text-sm font-medium text-ink-800 hover:text-blush-600"
                    >
                      {garment.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {garment.categoryName} · Talla {garment.sizeName}
                      {garment.brand ? ` · ${garment.brand}` : ''}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <ConditionBadge condition={garment.condition} />
                      <StatusBadge status={garment.status} />
                    </div>
                  </div>

                  <div className="hidden text-right sm:block">
                    <p className="text-sm tabular-nums text-ink-800">{formatPrice(garment.price)}</p>
                    <p className="mt-0.5 text-xs text-ink-500">Stock {garment.stockQuantity}</p>
                  </div>

                  {pendingDelete === garment.id ? (
                    <div className="flex shrink-0 gap-1.5">
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(garment.id)}
                      >
                        Confirmar
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setPendingDelete(null)}>
                        No
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(garment.id)}
                      aria-label={`Eliminar ${garment.name}`}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-blush-50 hover:text-blush-700"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {data && data.totalPages > 1 && (
            <nav className="flex items-center justify-center gap-3" aria-label="Paginación">
              <button
                type="button"
                onClick={() => setPage((p) => p - 1)}
                disabled={!data.hasPrevious}
                aria-label="Página anterior"
                className="flex size-10 items-center justify-center rounded-full border border-ink-800/15 text-ink-700 disabled:opacity-30"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <span className="text-sm text-ink-500">
                {data.page} de {data.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.hasNext}
                aria-label="Página siguiente"
                className="flex size-10 items-center justify-center rounded-full border border-ink-800/15 text-ink-700 disabled:opacity-30"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
