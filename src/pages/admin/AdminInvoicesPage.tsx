import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Plus, ReceiptText, Search, Users, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { InvoiceSummary } from '@/api/types'
import { Badge } from '@/components/ui/Badge'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { formatDateOnly, formatPrice } from '@/lib/format'

function InvoiceRow({ invoice }: { invoice: InvoiceSummary }) {
  const voided = invoice.status === 'Voided'
  const others = invoice.itemCount - 1

  return (
    <li>
      <Link
        to={`/admin/facturacion/${invoice.id}`}
        className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-4 transition-colors hover:bg-cream-100"
      >
        <div className="w-full min-w-0 sm:w-auto sm:flex-1">
          <p className="flex items-center gap-2 truncate text-sm font-semibold text-ink-900">
            <span className={voided ? 'text-ink-500 line-through' : undefined}>
              {invoice.customerName ?? 'Consumidor final'}
            </span>
            {voided && <Badge tone="blush">Anulada</Badge>}
          </p>
          <p className="truncate text-xs text-ink-600">
            {invoice.firstItemDescription}
            {others > 0 && <span className="text-ink-500"> y {others} {others === 1 ? 'lote más' : 'lotes más'}</span>}
          </p>
        </div>

        <p className="text-xs text-ink-500">
          {formatDateOnly(invoice.issuedOn)} · {invoice.invoiceNumber}
        </p>

        <p
          className={`ml-auto w-32 text-right text-sm font-semibold tabular-nums ${
            voided ? 'text-ink-500 line-through' : 'text-ink-900'
          }`}
        >
          {formatPrice(invoice.total)}
        </p>
      </Link>
    </li>
  )
}

/**
 * Historial de facturas al por mayor. Con `?cliente=<id>` muestra solo las de ese
 * cliente, que es como se llega desde su ficha.
 */
export function AdminInvoicesPage() {
  const [params, setParams] = useSearchParams()
  const customerId = params.get('cliente') ?? undefined
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const { data: customer } = useQuery({
    queryKey: ['admin', 'customers', 'detail', customerId],
    queryFn: () => adminApi.getCustomer(customerId!),
    enabled: customerId !== undefined,
  })

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['admin', 'invoices', 'list', { search, customerId, page }],
    queryFn: () => adminApi.listInvoices({ search: search || undefined, customerId, page }),
    placeholderData: keepPreviousData,
  })

  const newInvoiceHref = customerId ? `/admin/facturacion/nueva?cliente=${customerId}` : '/admin/facturacion/nueva'

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-blush-600">Al por mayor</p>
          <h1 className="text-4xl">Facturación</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Facturas de venta de costales con su PDF para el cliente. Las anuladas se quedan en el historial.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/clientes" className={buttonStyles('secondary')}>
            <Users className="size-4" aria-hidden />
            Clientes
          </Link>
          <Link to={newInvoiceHref} className={buttonStyles('primary')}>
            <Plus className="size-4" aria-hidden />
            Nueva factura
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
            setPage(1)
          }}
          className="relative w-full sm:w-80"
          role="search"
        >
          <label htmlFor="invoice-search" className="sr-only">
            Buscar facturas
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <input
            id="invoice-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Número, cliente, cédula o lote"
            className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
          />
        </form>

        {customerId && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 py-1.5 pl-3.5 pr-1.5 text-sm text-cream-50">
            Facturas de {customer?.name ?? '…'}
            <button
              type="button"
              onClick={() => {
                setParams({})
                setPage(1)
              }}
              aria-label="Ver las facturas de todos los clientes"
              className="flex size-6 items-center justify-center rounded-full hover:bg-ink-700"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </span>
        )}
      </div>

      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <EmptyState
          title={search || customerId ? 'Ninguna factura coincide' : 'Todavía no hay facturas'}
          description={
            search || customerId
              ? 'Prueba con otro número, nombre o cédula.'
              : 'Emite la primera: elige el cliente, escribe los lotes y descarga el PDF.'
          }
          icon={<ReceiptText className="size-6" aria-hidden />}
          action={
            <Link to={newInvoiceHref} className={buttonStyles('primary', 'sm')}>
              Nueva factura
            </Link>
          }
        />
      ) : (
        <>
          <ul
            className={`divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 transition-opacity ${
              isFetching ? 'opacity-60' : ''
            }`}
          >
            {data?.items.map((invoice) => <InvoiceRow key={invoice.id} invoice={invoice} />)}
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
    </div>
  )
}
