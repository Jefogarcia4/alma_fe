import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Banknote,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Pencil,
  Search,
  Shirt,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { CounterCategory, CounterSale, CounterSaleRequest } from '@/api/types'
import { LocalTabs } from '@/components/admin/LocalTabs'
import { SalesTrendChart } from '@/components/admin/SalesTrendChart'
import { StatCard } from '@/components/admin/StatCard'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatDateOnly, formatPrice, todayIso } from '@/lib/format'
import { Link } from 'react-router-dom'

/** Los números se guardan como texto para que el campo se pueda dejar vacío mientras se escribe. */
interface FormState {
  counterCategoryId: string
  description: string
  quantity: string
  unitPrice: string
  soldOn: string
  notes: string
}

function emptyForm(): FormState {
  return {
    counterCategoryId: '',
    description: '',
    quantity: '1',
    unitPrice: '',
    soldOn: todayIso(),
    notes: '',
  }
}

function toFormState(sale: CounterSale): FormState {
  return {
    counterCategoryId: sale.counterCategoryId,
    description: sale.description ?? '',
    quantity: String(sale.quantity),
    unitPrice: String(sale.unitPrice),
    soldOn: sale.soldOn,
    notes: sale.notes ?? '',
  }
}

/**
 * Alta y corrección de una venta del mostrador. El total no se escribe: sale de
 * cantidad × valor por prenda, igual que lo calcula el servidor al guardar.
 */
function CounterSaleForm({
  editing,
  categories,
  onCancelEdit,
}: {
  editing: CounterSale | null
  categories: CounterCategory[]
  onCancelEdit: () => void
}) {
  const [form, setForm] = useState<FormState>(() => (editing ? toFormState(editing) : emptyForm()))
  const [justSaved, setJustSaved] = useState(false)
  const queryClient = useQueryClient()

  const quantity = Number(form.quantity)
  const unitPrice = Number(form.unitPrice)
  const total = Number.isFinite(quantity) && Number.isFinite(unitPrice) ? quantity * unitPrice : 0

  const selected = categories.find((category) => category.id === form.counterCategoryId)

  // Al corregir, las prendas de la propia venta vuelven al montón antes de volver a
  // descontarlas, así que cuentan como disponibles.
  const available =
    selected === undefined
      ? null
      : selected.quantity + (editing?.counterCategoryId === selected.id ? editing.quantity : 0)

  const mutation = useMutation({
    mutationFn: (payload: CounterSaleRequest) =>
      editing ? adminApi.updateCounterSale(editing.id, payload) : adminApi.createCounterSale(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })

      if (editing) {
        onCancelEdit()
        return
      }

      // Tras registrar se limpia todo menos la fecha: lo normal es anotar varias
      // ventas del mismo día seguidas.
      setForm((previous) => ({ ...emptyForm(), soldOn: previous.soldOn }))
      setJustSaved(true)
    },
  })

  const update = (patch: Partial<FormState>) => {
    setForm((previous) => ({ ...previous, ...patch }))
    setJustSaved(false)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    mutation.mutate({
      counterCategoryId: form.counterCategoryId,
      description: form.description.trim() || null,
      quantity,
      unitPrice,
      soldOn: form.soldOn,
      notes: form.notes.trim() || null,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl">{editing ? 'Corregir venta' : 'Registrar venta'}</h2>
          <p className="mt-1 text-xs text-ink-500">
            {editing ? editing.saleNumber : 'Ropa vendida en el local, fuera del catálogo.'}
          </p>
        </div>

        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancelar la corrección"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </header>

      {categories.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-ink-800/20 px-4 py-5 text-sm text-ink-600">
          Todavía no hay categorías en el inventario del local. Crea la primera y vuelve:
          la venta descuenta de ahí.
          <Link
            to="/admin/local/inventario"
            className="mt-2 block font-semibold text-blush-600 underline underline-offset-4"
          >
            Ir al inventario
          </Link>
        </div>
      ) : (
        <Select
          label="Categoría"
          value={form.counterCategoryId}
          onChange={(e) => update({ counterCategoryId: e.target.value })}
          hint={
            available === null
              ? 'De aquí se descuentan las prendas vendidas.'
              : `Quedan ${available} prendas de «${selected?.name}».`
          }
          required
        >
          <option value="">Elige una categoría…</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} ({category.quantity})
            </option>
          ))}
        </Select>
      )}

      <Input
        label="Descripción (opcional)"
        value={form.description}
        onChange={(e) => update({ description: e.target.value })}
        placeholder="Talla M, las de flores"
        maxLength={200}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Cantidad de prendas"
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          step={1}
          value={form.quantity}
          onChange={(e) => update({ quantity: e.target.value })}
          required
        />

        <Input
          label="Valor por prenda"
          type="number"
          inputMode="numeric"
          min={1}
          // «any» a propósito: con un salto fijo el navegador rechaza cualquier
          // precio que no sea múltiplo suyo, y aquí se cobran 25.500 igual que 25.000.
          step="any"
          value={form.unitPrice}
          onChange={(e) => update({ unitPrice: e.target.value })}
          placeholder="25000"
          required
        />
      </div>

      {/* Sólo de lectura: es el resultado, no un dato que se teclee. */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="counter-sale-total" className="eyebrow text-ink-600">
          Total de la venta
        </label>
        <output
          id="counter-sale-total"
          aria-live="polite"
          className="rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-200/70 px-4 py-3 font-[family-name:var(--font-display)] text-2xl tabular-nums text-ink-900"
        >
          {formatPrice(total > 0 ? total : 0)}
        </output>
        <p className="text-xs text-ink-500">Cantidad × valor por prenda.</p>
      </div>

      <Input
        label="Fecha de la venta"
        type="date"
        value={form.soldOn}
        max={todayIso()}
        onChange={(e) => update({ soldOn: e.target.value })}
        required
      />

      <Textarea
        label="Notas (opcional)"
        value={form.notes}
        onChange={(e) => update({ notes: e.target.value })}
        placeholder="Forma de pago, quién compró…"
        maxLength={500}
        className="min-h-20"
      />

      {available !== null && quantity > available && (
        <InlineAlert>
          {available === 0
            ? `No quedan prendas de «${selected?.name}». Añade existencias en el inventario.`
            : `Solo quedan ${available} prendas de «${selected?.name}».`}
        </InlineAlert>
      )}

      {mutation.isError && (
        <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo guardar la venta.')}</InlineAlert>
      )}

      {justSaved && !mutation.isError && <InlineAlert tone="success">Venta registrada.</InlineAlert>}

      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={mutation.isPending}
          disabled={categories.length === 0 || (available !== null && quantity > available)}
          className="flex-1"
        >
          {editing ? 'Guardar cambios' : 'Registrar venta'}
        </Button>

        {editing && (
          <Button type="button" variant="secondary" onClick={onCancelEdit}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}

function SaleRow({
  sale,
  isEditing,
  onEdit,
}: {
  sale: CounterSale
  isEditing: boolean
  onEdit: () => void
}) {
  const [pendingDelete, setPendingDelete] = useState(false)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteCounterSale(sale.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  return (
    <li className={isEditing ? 'bg-blush-50/60' : undefined}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4">
        <div className="w-full min-w-0 sm:w-auto sm:flex-1">
          <p className="truncate text-sm font-medium text-ink-800">
            {sale.categoryName}
            {sale.description && <span className="text-ink-600"> · {sale.description}</span>}
          </p>
          <p className="text-xs text-ink-500">
            {formatDateOnly(sale.soldOn)} · {sale.saleNumber}
          </p>
          {sale.notes && <p className="mt-1 text-xs italic text-ink-500">{sale.notes}</p>}
        </div>

        <p className="text-xs tabular-nums text-ink-600">
          {sale.quantity} × {formatPrice(sale.unitPrice)}
        </p>

        <p className="ml-auto w-28 text-right text-sm tabular-nums text-ink-900">
          {formatPrice(sale.total)}
        </p>

        {pendingDelete ? (
          <div className="flex shrink-0 gap-1.5">
            <Button
              size="sm"
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              Confirmar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPendingDelete(false)}>
              No
            </Button>
          </div>
        ) : (
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Corregir la venta ${sale.saleNumber}`}
              className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
            >
              <Pencil className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(true)}
              aria-label={`Eliminar la venta ${sale.saleNumber}`}
              className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-blush-50 hover:text-blush-700"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {deleteMutation.isError && (
        <div className="px-4 pb-3">
          <InlineAlert>{getErrorMessage(deleteMutation.error, 'No se pudo eliminar.')}</InlineAlert>
        </div>
      )}
    </li>
  )
}

export function AdminCounterSalesPage() {
  const [editing, setEditing] = useState<CounterSale | null>(null)
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['admin', 'counter-sales', 'stats'],
    queryFn: adminApi.counterSaleStats,
  })

  // El combo del formulario y el aviso de existencias salen de aquí.
  const { data: categories } = useQuery({
    queryKey: ['admin', 'counter-inventory'],
    queryFn: adminApi.listCounterCategories,
  })

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['admin', 'counter-sales', 'list', { search, from, to, page }],
    queryFn: () =>
      adminApi.listCounterSales({
        search: search || undefined,
        from: from || undefined,
        to: to || undefined,
        page,
      }),
    placeholderData: keepPreviousData,
  })

  const startEditing = (sale: CounterSale) => {
    setEditing(sale)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-blush-600">Local</p>
          <h1 className="text-4xl">Ventas en local</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Lo que se vende en el mostrador y nunca pasó por el catálogo. Cada venta descuenta
            del inventario del local.
          </p>
        </div>

        <LocalTabs />
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-8">
          {/* La clave reinicia el formulario al entrar o salir de una corrección. */}
          <CounterSaleForm
            key={editing?.id ?? 'nueva'}
            editing={editing}
            categories={categories ?? []}
            onCancelEdit={() => setEditing(null)}
          />
        </div>

        <div className="space-y-6">
          {statsError ? (
            <ErrorState message={getErrorMessage(statsError)} onRetry={() => refetchStats()} />
          ) : isLoadingStats || !stats ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCard
                  label="Vendido hoy"
                  value={formatPrice(stats.revenueToday)}
                  icon={<Banknote className="size-4" aria-hidden />}
                  accent={stats.revenueToday > 0}
                  hint={`${stats.garmentsToday} prendas en ${stats.salesToday} ventas`}
                />
                <StatCard
                  label="Vendido este mes"
                  value={formatPrice(stats.revenueThisMonth)}
                  icon={<CircleDollarSign className="size-4" aria-hidden />}
                  hint={`Mes pasado: ${formatPrice(stats.revenuePreviousMonth)}`}
                />
                <StatCard
                  label="Prendas este mes"
                  value={String(stats.garmentsThisMonth)}
                  icon={<Shirt className="size-4" aria-hidden />}
                  hint={`${stats.salesThisMonth} ventas registradas`}
                />
                <StatCard
                  label="Promedio por prenda"
                  value={formatPrice(stats.averagePricePerGarment)}
                  icon={<Tag className="size-4" aria-hidden />}
                  hint="Este mes"
                />
              </div>

              <SalesTrendChart series={stats.dailySeries} />
            </>
          )}
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl">Historial</h2>

          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSearch(searchInput.trim())
                setPage(1)
              }}
              className="relative"
              role="search"
            >
              <label htmlFor="counter-sale-search" className="sr-only">
                Buscar ventas del local
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
                aria-hidden
              />
              <input
                id="counter-sale-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Descripción o número"
                className="h-11 w-56 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
              />
            </form>

            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-ink-500" aria-hidden />
              <label htmlFor="counter-sale-from" className="sr-only">
                Desde
              </label>
              <input
                id="counter-sale-from"
                type="date"
                value={from}
                max={to || todayIso()}
                onChange={(e) => {
                  setFrom(e.target.value)
                  setPage(1)
                }}
                className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-400 focus:outline-none"
              />
              <span className="text-sm text-ink-500">a</span>
              <label htmlFor="counter-sale-to" className="sr-only">
                Hasta
              </label>
              <input
                id="counter-sale-to"
                type="date"
                value={to}
                min={from || undefined}
                max={todayIso()}
                onChange={(e) => {
                  setTo(e.target.value)
                  setPage(1)
                }}
                className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {error ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : data && data.items.length === 0 ? (
          <EmptyState
            title="Sin ventas registradas"
            description="Las ventas del mostrador que anotes aparecerán aquí, de la más reciente a la más antigua."
            icon={<Banknote className="size-6" aria-hidden />}
          />
        ) : (
          <>
            {/* Al refiltrar se mantiene lo anterior atenuado: sin saltos de maquetación. */}
            <ul
              className={`divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 transition-opacity ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {data?.items.map((sale) => (
                <SaleRow
                  key={sale.id}
                  sale={sale}
                  isEditing={editing?.id === sale.id}
                  onEdit={() => startEditing(sale)}
                />
              ))}
            </ul>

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
      </section>
    </div>
  )
}
