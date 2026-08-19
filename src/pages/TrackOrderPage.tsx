import { useMutation } from '@tanstack/react-query'
import { Package, Search } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { orderApi } from '@/api/endpoints'
import type { Order, OrderStatus } from '@/api/types'
import { OrderStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { formatDateTime, formatPrice } from '@/lib/format'

const timeline: { status: OrderStatus; label: string }[] = [
  { status: 'Pending', label: 'Recibido' },
  { status: 'Confirmed', label: 'Pago confirmado' },
  { status: 'Shipped', label: 'En camino' },
  { status: 'Delivered', label: 'Entregado' },
]

export function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')

  const mutation = useMutation({
    mutationFn: () => orderApi.track(orderNumber.trim(), email.trim()),
  })

  const order: Order | undefined = mutation.data
  const currentStep = order ? timeline.findIndex((t) => t.status === order.status) : -1

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <header className="mb-10 text-center">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-blush-100 text-blush-600">
          <Package className="size-6" aria-hidden />
        </div>
        <p className="eyebrow mb-2 text-blush-600">Seguimiento</p>
        <h1 className="text-4xl">¿Dónde está mi pedido?</h1>
        <p className="mt-4 text-sm text-ink-500">
          Escribe el número que te dimos al confirmar y el correo con el que compraste.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          mutation.mutate()
        }}
        className="space-y-5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6"
      >
        <Input
          label="Número de pedido"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="ALMA-2026-0001"
          required
        />
        <Input
          label="Correo de la compra"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
          required
        />

        <Button
          type="submit"
          className="w-full"
          isLoading={mutation.isPending}
          leftIcon={<Search className="size-4" aria-hidden />}
        >
          Buscar pedido
        </Button>

        {mutation.isError && (
          <InlineAlert>
            {getErrorMessage(mutation.error, 'No encontramos ningún pedido con esos datos.')}
          </InlineAlert>
        )}
      </form>

      {order && (
        <section className="mt-10 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-ink-500">Pedido</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-ink-900">
                {order.orderNumber}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          {order.status === 'Cancelled' ? (
            <InlineAlert>Este pedido fue cancelado. Escríbenos si crees que es un error.</InlineAlert>
          ) : (
            <ol className="mb-7 flex">
              {timeline.map((step, index) => {
                const isDone = index <= currentStep

                return (
                  <li key={step.status} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full items-center">
                      <span
                        className={
                          index === 0
                            ? 'h-px flex-1 bg-transparent'
                            : isDone
                              ? 'h-px flex-1 bg-blush-400'
                              : 'h-px flex-1 bg-ink-800/12'
                        }
                      />
                      <span
                        className={
                          isDone
                            ? 'size-3 shrink-0 rounded-full bg-blush-500'
                            : 'size-3 shrink-0 rounded-full border border-ink-800/20 bg-cream-50'
                        }
                      />
                      <span
                        className={
                          index === timeline.length - 1
                            ? 'h-px flex-1 bg-transparent'
                            : index < currentStep
                              ? 'h-px flex-1 bg-blush-400'
                              : 'h-px flex-1 bg-ink-800/12'
                        }
                      />
                    </div>
                    <span
                      className={
                        isDone
                          ? 'text-center text-[0.6875rem] text-ink-800'
                          : 'text-center text-[0.6875rem] text-ink-500'
                      }
                    >
                      {step.label}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}

          <ul className="space-y-3 border-t border-ink-800/8 pt-5">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200">
                  {item.photoUrl && (
                    <img src={item.photoUrl} alt="" className="size-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm text-ink-800">{item.garmentName}</p>
                  <p className="eyebrow mt-0.5 text-ink-500">
                    Talla {item.garmentSize} · {item.quantity}
                  </p>
                </div>
                <span className="text-sm tabular-nums text-ink-700">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-baseline justify-between border-t border-ink-800/8 pt-4">
            <span className="eyebrow text-ink-600">Total</span>
            <span className="font-[family-name:var(--font-display)] text-2xl tabular-nums text-ink-900">
              {formatPrice(order.total)}
            </span>
          </div>

          <p className="mt-4 text-xs text-ink-500">
            Pedido realizado el {formatDateTime(order.createdAtUtc)}.
          </p>
        </section>
      )}
    </div>
  )
}
