import { useMutation } from '@tanstack/react-query'
import { Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { orderApi } from '@/api/endpoints'
import type { CreateOrderRequest } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input, Textarea } from '@/components/ui/Field'
import { EmptyState, InlineAlert } from '@/components/ui/Feedback'
import { formatPrice } from '@/lib/format'
import { selectCartSubtotal, useCartStore } from '@/stores/cartStore'

const FREE_SHIPPING_THRESHOLD = 200_000
const FLAT_SHIPPING = 12_000

interface FormState {
  customerName: string
  customerEmail: string
  customerPhone: string
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  notes: string
}

const emptyForm: FormState = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  notes: '',
}

export function CheckoutPage() {
  const { lines, clear } = useCartStore()
  const subtotal = useCartStore(selectCartSubtotal)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const navigate = useNavigate()

  // Se replica el cálculo del servidor sólo para mostrarlo; el importe real lo fija el API.
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING
  const total = subtotal + shipping

  const mutation = useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.create(payload),
    onSuccess: (order) => {
      clear()
      navigate(`/pedido/confirmado/${order.orderNumber}`, { state: { order } })
    },
  })

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  /** Validación en cliente para dar respuesta inmediata; el API vuelve a validarlo todo. */
  function validate(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {}

    if (!form.customerName.trim()) errors.customerName = 'Necesitamos tu nombre.'
    if (!form.customerEmail.trim()) errors.customerEmail = 'Necesitamos tu correo.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail))
      errors.customerEmail = 'Ese correo no parece válido.'
    if (!form.customerPhone.trim()) errors.customerPhone = 'Necesitamos un teléfono de contacto.'
    if (!form.line1.trim()) errors.line1 = 'La dirección es obligatoria.'
    if (!form.city.trim()) errors.city = 'La ciudad es obligatoria.'

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()

    if (!validate()) {
      return
    }

    mutation.mutate({
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      shippingAddress: {
        line1: form.line1,
        line2: form.line2 || null,
        city: form.city,
        state: form.state || null,
        postalCode: form.postalCode || null,
        country: 'Colombia',
      },
      items: lines.map((l) => ({ garmentId: l.garmentId, quantity: l.quantity })),
      notes: form.notes || null,
    })
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <EmptyState
          title="Tu bolsa está vacía"
          description="Añade alguna prenda antes de pasar por caja."
          action={
            <Link to="/catalogo" className={buttonStyles()}>
              Ver el catálogo
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
      <header className="mb-10">
        <p className="eyebrow mb-2 text-blush-600">Último paso</p>
        <h1 className="text-4xl sm:text-5xl">Finalizar compra</h1>
      </header>

      <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div className="space-y-10">
          {mutation.isError && (
            <InlineAlert>{getErrorMessage(mutation.error, 'No pudimos confirmar el pedido.')}</InlineAlert>
          )}

          <section className="space-y-5">
            <h2 className="text-2xl">Tus datos</h2>

            <Input
              label="Nombre completo"
              value={form.customerName}
              onChange={(e) => set('customerName', e.target.value)}
              error={fieldErrors.customerName}
              autoComplete="name"
              required
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Correo"
                type="email"
                value={form.customerEmail}
                onChange={(e) => set('customerEmail', e.target.value)}
                error={fieldErrors.customerEmail}
                hint="Te enviamos ahí la confirmación."
                autoComplete="email"
                required
              />
              <Input
                label="Teléfono"
                type="tel"
                value={form.customerPhone}
                onChange={(e) => set('customerPhone', e.target.value)}
                error={fieldErrors.customerPhone}
                autoComplete="tel"
                required
              />
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-2xl">Dirección de envío</h2>

            <Input
              label="Dirección"
              value={form.line1}
              onChange={(e) => set('line1', e.target.value)}
              error={fieldErrors.line1}
              placeholder="Calle 45 # 12-30"
              autoComplete="address-line1"
              required
            />

            <Input
              label="Apartamento, torre, referencia (opcional)"
              value={form.line2}
              onChange={(e) => set('line2', e.target.value)}
              autoComplete="address-line2"
            />

            <div className="grid gap-5 sm:grid-cols-3">
              <Input
                label="Ciudad"
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
                error={fieldErrors.city}
                autoComplete="address-level2"
                required
              />
              <Input
                label="Departamento"
                value={form.state}
                onChange={(e) => set('state', e.target.value)}
                autoComplete="address-level1"
              />
              <Input
                label="Código postal"
                value={form.postalCode}
                onChange={(e) => set('postalCode', e.target.value)}
                autoComplete="postal-code"
              />
            </div>

            <Textarea
              label="Notas para el envío (opcional)"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Horario de entrega, indicaciones para llegar…"
            />
          </section>
        </div>

        {/* ------------------------------------------------------ resumen */}
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
            <h2 className="mb-5 text-xl">Tu pedido</h2>

            <ul className="mb-5 space-y-4 border-b border-ink-800/8 pb-5">
              {lines.map((line) => (
                <li key={line.garmentId} className="flex gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200">
                    {line.photoUrl && (
                      <img src={line.photoUrl} alt="" className="size-full object-cover" loading="lazy" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm text-ink-800">{line.name}</p>
                    <p className="eyebrow mt-0.5 text-ink-500">
                      Talla {line.sizeName} · {line.quantity}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums text-ink-700">
                    {formatPrice(line.price * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Subtotal</dt>
                <dd className="tabular-nums text-ink-700">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Envío</dt>
                <dd className="tabular-nums text-ink-700">
                  {shipping === 0 ? <span className="text-sage-700">Gratis</span> : formatPrice(shipping)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink-800/8 pt-3">
                <dt className="eyebrow text-ink-600">Total</dt>
                <dd className="font-[family-name:var(--font-display)] text-2xl tabular-nums text-ink-900">
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>

            <Button type="submit" size="lg" className="mt-6 w-full" isLoading={mutation.isPending}>
              Confirmar pedido
            </Button>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-500">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Al confirmar apartamos las prendas a tu nombre y te escribimos con las
              instrucciones de pago.
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
