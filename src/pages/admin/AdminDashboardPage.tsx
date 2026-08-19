import { useQuery } from '@tanstack/react-query'
import {
  Archive,
  CircleDollarSign,
  HandCoins,
  Package,
  PencilLine,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import { StatCard } from '@/components/admin/StatCard'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { formatPrice } from '@/lib/format'

export function AdminDashboardPage() {
  const { data: stats, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: adminApi.stats,
  })

  const { data: recentOrders } = useQuery({
    queryKey: ['admin', 'orders', 'recent'],
    queryFn: () => adminApi.listOrders({ page: 1 }),
  })

  if (error) {
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow mb-2 text-blush-600">Panel</p>
        <h1 className="text-4xl">Resumen</h1>
      </header>

      {isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Pedidos pendientes"
              value={String(stats.pendingOrders)}
              icon={<ShoppingBag className="size-4" aria-hidden />}
              accent={stats.pendingOrders > 0}
            />
            <StatCard
              label="Ventas del mes"
              value={formatPrice(stats.revenueThisMonth + stats.counterSalesThisMonth)}
              icon={<CircleDollarSign className="size-4" aria-hidden />}
              hint={`Tienda ${formatPrice(stats.revenueThisMonth)} · Local ${formatPrice(
                stats.counterSalesThisMonth,
              )}`}
            />
            <StatCard
              label="Prendas disponibles"
              value={String(stats.availableGarments)}
              icon={<Sparkles className="size-4" aria-hidden />}
            />
            <StatCard
              label="Valor del inventario"
              value={formatPrice(stats.inventoryValue)}
              icon={<Archive className="size-4" aria-hidden />}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Saldos por revisar"
              value={String(stats.pendingSellSubmissions)}
              icon={<HandCoins className="size-4" aria-hidden />}
              accent={stats.pendingSellSubmissions > 0}
              to="/admin/ventas"
            />
            <StatCard
              label="Total de prendas"
              value={String(stats.totalGarments)}
              icon={<Package className="size-4" aria-hidden />}
            />
            <StatCard
              label="Borradores"
              value={String(stats.draftGarments)}
              icon={<PencilLine className="size-4" aria-hidden />}
            />
            <StatCard
              label="Vendidas"
              value={String(stats.soldGarments)}
              icon={<Archive className="size-4" aria-hidden />}
            />
          </div>
        </>
      )}

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">Últimos pedidos</h2>
          <Link to="/admin/pedidos" className="eyebrow text-ink-600 hover:text-blush-600">
            Ver todos
          </Link>
        </div>

        {recentOrders && recentOrders.items.length > 0 ? (
          <ul className="divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50">
            {recentOrders.items.slice(0, 5).map((order) => (
              <li key={order.id}>
                <Link
                  to="/admin/pedidos"
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-cream-200/50"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-800">{order.orderNumber}</p>
                    <p className="text-xs text-ink-500">{order.customerName}</p>
                  </div>
                  <span className="text-sm tabular-nums text-ink-700">
                    {formatPrice(order.total)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 px-5 py-10 text-center text-sm text-ink-500">
            Todavía no hay pedidos.
          </p>
        )}
      </section>
    </div>
  )
}
