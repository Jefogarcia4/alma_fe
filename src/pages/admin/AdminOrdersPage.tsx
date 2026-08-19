import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Search } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { Order, OrderStatus } from '@/api/types'
import { OrderStatusBadge } from '@/components/ui/Badge'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatDateTime, formatPrice } from '@/lib/format'

/** Transiciones válidas. Debe coincidir con Order.TransitionTo del dominio. */
const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
}

const statusLabels: Record<OrderStatus, string> = {
  Pending: 'Pendiente',
  Confirmed: 'Confirmado',
  Shipped: 'Enviado',
  Delivered: 'Entregado',
  Cancelled: 'Cancelado',
}

function OrderRow({ order }: { order: Order }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (status: OrderStatus) => adminApi.updateOrderStatus(order.id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  const transitions = nextStatuses[order.status]

  return (
    <li>
      <div className="flex flex-wrap items-center gap-4 px-4 py-4">
        <button
          type="button"
          onClick={() => setIsExpanded((open) => !open)}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <ChevronDown
            className={`size-4 shrink-0 text-ink-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            aria-hidden
          />
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink-800">{order.orderNumber}</p>
            <p className="truncate text-xs text-ink-500">
              {order.customerName} · {formatDateTime(order.createdAtUtc)}
            </p>
          </div>
        </button>

        <OrderStatusBadge status={order.status} />

        <span className="text-sm tabular-nums text-ink-800">{formatPrice(order.total)}</span>

        {transitions.length > 0 && (
          <select
            value=""
            disabled={mutation.isPending}
            onChange={(e) => {
              if (e.target.value) mutation.mutate(e.target.value as OrderStatus)
            }}
            aria-label={`Cambiar estado del pedido ${order.orderNumber}`}
            className="h-9 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-100 px-2.5 text-xs focus:border-blush-400 focus:outline-none"
          >
            <option value="">Cambiar a…</option>
            {transitions.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        )}
      </div>

      {mutation.isError && (
        <div className="px-4 pb-3">
          <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo cambiar el estado.')}</InlineAlert>
        </div>
      )}

      {isExpanded && (
        <div className="grid gap-6 border-t border-ink-800/8 bg-cream-100/60 px-4 py-5 sm:grid-cols-2">
          <div>
            <h4 className="eyebrow mb-3 text-ink-500">Prendas</h4>
            <ul className="space-y-2.5">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5">
                  <div className="size-11 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200">
                    {item.photoUrl && (
                      <img src={item.photoUrl} alt="" className="size-full object-cover" loading="lazy" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs text-ink-800">{item.garmentName}</p>
                    <p className="text-[0.6875rem] text-ink-500">
                      Talla {item.garmentSize} · {item.quantity} ud.
                    </p>
                  </div>
                  <span className="text-xs tabular-nums text-ink-600">
                    {formatPrice(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <h4 className="eyebrow mb-2 text-ink-500">Contacto</h4>
              <p className="text-ink-700">{order.customerEmail}</p>
              <p className="text-ink-700">{order.customerPhone}</p>
            </div>

            <div>
              <h4 className="eyebrow mb-2 text-ink-500">Envío</h4>
              <address className="not-italic leading-relaxed text-ink-700">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 && <>, {order.shippingAddress.line2}</>}
                <br />
                {order.shippingAddress.city}
                {order.shippingAddress.state && `, ${order.shippingAddress.state}`}
                {order.shippingAddress.postalCode && ` ${order.shippingAddress.postalCode}`}
              </address>
            </div>

            {order.notes && (
              <div>
                <h4 className="eyebrow mb-2 text-ink-500">Notas</h4>
                <p className="leading-relaxed text-ink-700">{order.notes}</p>
              </div>
            )}

            <div className="border-t border-ink-800/8 pt-3">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Envío</span>
                <span className="tabular-nums">{formatPrice(order.shippingCost)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm text-ink-900">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </li>
  )
}

export function AdminOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'orders', { status, search }],
    queryFn: () =>
      adminApi.listOrders({
        status: status || undefined,
        search: search || undefined,
        page: 1,
      }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow mb-2 text-blush-600">Ventas</p>
        <h1 className="text-4xl">Pedidos</h1>
      </header>

      <div className="flex flex-wrap gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
          }}
          className="relative flex-1 sm:max-w-xs"
          role="search"
        >
          <label htmlFor="order-search" className="sr-only">
            Buscar pedidos
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <input
            id="order-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Número, nombre o correo"
            className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
          />
        </form>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus | '')}
          aria-label="Filtrar por estado"
          className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-400 focus:outline-none"
        >
          <option value="">Todos los estados</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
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
          title="Sin pedidos todavía"
          description="Cuando alguien compre en la tienda, el pedido aparecerá aquí."
        />
      ) : (
        <ul className="divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50">
          {data?.items.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}
    </div>
  )
}
