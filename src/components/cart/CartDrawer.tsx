import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/format'
import { selectCartSubtotal, useCartStore } from '@/stores/cartStore'

const FREE_SHIPPING_THRESHOLD = 200_000

export function CartDrawer() {
  const { lines, isOpen, close, remove, setQuantity } = useCartStore()
  const subtotal = useCartStore(selectCartSubtotal)
  const navigate = useNavigate()

  // Cerrar con Escape y bloquear el scroll del fondo mientras el panel está abierto.
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, close])

  if (!isOpen) return null

  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Cerrar la bolsa"
        onClick={close}
        className="absolute inset-0 bg-ink-900/35 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Tu bolsa"
        className="relative flex h-full w-full max-w-md flex-col bg-cream-100 shadow-[var(--shadow-lift)]"
      >
        <header className="flex items-center justify-between border-b border-ink-800/10 px-6 py-5">
          <h2 className="text-2xl">Tu bolsa</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="flex size-9 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 hover:text-ink-900"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-cream-200 text-ink-500">
              <ShoppingBag className="size-7" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl">Todavía está vacía</h3>
              <p className="text-sm text-ink-500">
                Cada prenda de Alma es casi siempre única. Si te gusta, es tuya.
              </p>
            </div>
            <Button
              onClick={() => {
                close()
                navigate('/catalogo')
              }}
            >
              Ver el catálogo
            </Button>
          </div>
        ) : (
          <>
            {/* Barra de progreso hacia el envío gratis: empuja el ticket medio sin ser agresiva. */}
            <div className="border-b border-ink-800/8 bg-cream-50 px-6 py-4">
              {missingForFreeShipping > 0 ? (
                <p className="text-xs text-ink-600">
                  Te faltan{' '}
                  <strong className="font-medium text-ink-900">
                    {formatPrice(missingForFreeShipping)}
                  </strong>{' '}
                  para el envío gratis
                </p>
              ) : (
                <p className="text-xs text-sage-700">¡Tienes envío gratis!</p>
              )}
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-cream-300">
                <div
                  className="h-full rounded-full bg-blush-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink-800/8 overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.garmentId} className="flex gap-4 py-5">
                  <Link
                    to={`/prenda/${line.slug}`}
                    onClick={close}
                    className="size-24 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200"
                  >
                    {line.photoUrl ? (
                      <img
                        src={line.photoUrl}
                        alt={line.name}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="surface-hatch size-full" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link
                        to={`/prenda/${line.slug}`}
                        onClick={close}
                        className="line-clamp-2 text-sm font-medium text-ink-800 hover:text-blush-600"
                      >
                        {line.name}
                      </Link>
                      <p className="eyebrow mt-1 text-ink-500">Talla {line.sizeName}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-ink-800/15">
                        <button
                          type="button"
                          onClick={() => setQuantity(line.garmentId, line.quantity - 1)}
                          aria-label={`Quitar una unidad de ${line.name}`}
                          className="flex size-8 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                        >
                          <Minus className="size-3.5" aria-hidden />
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(line.garmentId, line.quantity + 1)}
                          disabled={line.quantity >= line.maxQuantity}
                          aria-label={`Añadir una unidad de ${line.name}`}
                          className="flex size-8 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 disabled:opacity-30"
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium tabular-nums text-ink-800">
                          {formatPrice(line.price * line.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(line.garmentId)}
                          aria-label={`Quitar ${line.name} de la bolsa`}
                          className="text-ink-500 transition-colors hover:text-blush-700"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="space-y-4 border-t border-ink-800/10 bg-cream-50 px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-ink-500">Subtotal</span>
                <span className="text-xl tabular-nums text-ink-900">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-ink-500">
                El envío se calcula al confirmar el pedido.
              </p>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  close()
                  navigate('/checkout')
                }}
              >
                Finalizar compra
              </Button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
