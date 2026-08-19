import { CheckCircle2 } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import type { Order } from '@/api/types'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { formatPrice } from '@/lib/format'

export function OrderConfirmedPage() {
  const { orderNumber = '' } = useParams()
  const location = useLocation()

  // El pedido llega por state al venir del checkout; si se recarga, sólo tenemos el número.
  const order = (location.state as { order?: Order } | null)?.order

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="mx-auto mb-7 flex size-16 items-center justify-center rounded-full bg-sage-100 text-sage-700">
        <CheckCircle2 className="size-8" aria-hidden />
      </div>

      <p className="eyebrow mb-3 text-blush-600">Pedido confirmado</p>
      <h1 className="text-4xl sm:text-5xl">Gracias por darles una nueva historia</h1>

      <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-ink-600">
        Guardamos tu pedido con la referencia{' '}
        <strong className="font-medium text-ink-900">{orderNumber}</strong>. Te escribimos al
        correo con las instrucciones de pago y el seguimiento del envío.
      </p>

      {order && (
        <div className="mt-10 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6 text-left">
          <ul className="space-y-4 border-b border-ink-800/8 pb-5">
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
                <span className="text-sm tabular-nums text-ink-700">
                  {formatPrice(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd className="tabular-nums text-ink-700">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">Envío</dt>
              <dd className="tabular-nums text-ink-700">
                {order.shippingCost === 0 ? (
                  <span className="text-sage-700">Gratis</span>
                ) : (
                  formatPrice(order.shippingCost)
                )}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-ink-800/8 pt-3">
              <dt className="eyebrow text-ink-600">Total</dt>
              <dd className="font-[family-name:var(--font-display)] text-2xl tabular-nums text-ink-900">
                {formatPrice(order.total)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/catalogo" className={buttonStyles('primary', 'lg')}>
          Seguir mirando
        </Link>
        <Link to="/pedido" className={buttonStyles('secondary', 'lg')}>
          Seguir mi pedido
        </Link>
      </div>
    </div>
  )
}
