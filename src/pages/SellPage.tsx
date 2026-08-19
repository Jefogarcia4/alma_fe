import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, Clock, HandCoins, Package, Plus, Recycle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { sellApi } from '@/api/endpoints'
import type { CreateSellSubmissionRequest, SellSubmissionReceipt } from '@/api/types'
import { SellLotCard } from '@/components/sell/SellLotCard'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input, Textarea } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { formatPrice } from '@/lib/format'
import {
  createDraftLot,
  MAX_LOTS_PER_SUBMISSION,
  pricePerGarment,
  type DraftLot,
  type DraftLotErrors,
} from '@/lib/sellDraft'

interface SellerForm {
  sellerName: string
  sellerEmail: string
  sellerPhone: string
  city: string
  notes: string
}

const emptySeller: SellerForm = {
  sellerName: '',
  sellerEmail: '',
  sellerPhone: '',
  city: '',
  notes: '',
}

const promises = [
  {
    Icon: Package,
    title: 'El lote entero',
    body: 'No compramos prenda por prenda: nos llevamos el paquete completo de una vez.',
  },
  {
    Icon: HandCoins,
    title: 'Tú pones el precio',
    body: 'Un solo valor por todo el lote. Si algo no nos cuadra, lo hablamos contigo antes.',
  },
  {
    Icon: Recycle,
    title: 'Nada se pierde',
    body: 'Lo que no encaje en la tienda te lo devolvemos o lo llevamos a donación, tú eliges.',
  },
]

/** Contador para dar a cada lote una clave estable sin depender de su posición. */
let lotCounter = 0

const nextLotKey = () => `lote-${++lotCounter}`

export function SellPage() {
  const [seller, setSeller] = useState<SellerForm>(emptySeller)
  const [sellerErrors, setSellerErrors] = useState<Partial<Record<keyof SellerForm, string>>>({})
  const [lots, setLots] = useState<DraftLot[]>(() => [createDraftLot(nextLotKey())])
  const [lotErrors, setLotErrors] = useState<Record<string, DraftLotErrors>>({})
  const [receipt, setReceipt] = useState<SellSubmissionReceipt | null>(null)

  const mutation = useMutation({
    mutationFn: (payload: CreateSellSubmissionRequest) => sellApi.create(payload),
    onSuccess: (created) => {
      setReceipt(created)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  })

  const total = lots.reduce((sum, lot) => sum + (Number(lot.askingPrice) || 0), 0)
  const garments = lots.reduce((sum, lot) => sum + (Number(lot.quantity) || 0), 0)
  const photoCount = lots.reduce((sum, lot) => sum + lot.photos.length, 0)
  const averagePerGarment = pricePerGarment(total, garments)

  function setSellerField<K extends keyof SellerForm>(key: K, value: string) {
    setSeller((prev) => ({ ...prev, [key]: value }))
    setSellerErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function patchLot(key: string, patch: Partial<DraftLot>) {
    setLots((prev) => prev.map((lot) => (lot.key === key ? { ...lot, ...patch } : lot)))
    setLotErrors((prev) => ({ ...prev, [key]: {} }))
  }

  function addLot() {
    setLots((prev) => [...prev, createDraftLot(nextLotKey())])
  }

  function removeLot(key: string) {
    setLots((prev) => prev.filter((lot) => lot.key !== key))
    setLotErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  /** Valida en cliente para responder al instante; el API lo vuelve a validar todo. */
  function validate(): boolean {
    const errors: Partial<Record<keyof SellerForm, string>> = {}

    if (!seller.sellerName.trim()) errors.sellerName = 'Necesitamos tu nombre.'
    if (!seller.sellerEmail.trim()) errors.sellerEmail = 'Necesitamos tu correo.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(seller.sellerEmail))
      errors.sellerEmail = 'Ese correo no parece válido.'
    if (!seller.sellerPhone.trim()) errors.sellerPhone = 'Déjanos un teléfono o WhatsApp.'
    if (!seller.city.trim()) errors.city = '¿Desde qué ciudad nos escribes?'

    const perLot: Record<string, DraftLotErrors> = {}

    for (const lot of lots) {
      const lotError: DraftLotErrors = {}

      if (!lot.title.trim()) lotError.title = 'Cuéntanos qué trae el lote.'
      if (!(Number(lot.quantity) > 0)) lotError.quantity = 'Cuántas prendas son.'
      if (!(Number(lot.askingPrice) > 0)) lotError.askingPrice = 'Ponle un precio al lote.'
      if (lot.photos.length === 0) lotError.photos = 'Sube al menos una foto.'

      if (Object.keys(lotError).length > 0) {
        perLot[lot.key] = lotError
      }
    }

    setSellerErrors(errors)
    setLotErrors(perLot)

    return Object.keys(errors).length === 0 && Object.keys(perLot).length === 0
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()

    if (!validate()) {
      // Sin esto el error puede quedar fuera de pantalla en un formulario largo.
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      return
    }

    mutation.mutate({
      sellerName: seller.sellerName,
      sellerEmail: seller.sellerEmail,
      sellerPhone: seller.sellerPhone,
      city: seller.city,
      notes: seller.notes || null,
      lots: lots.map((lot) => ({
        title: lot.title,
        description: lot.description || null,
        quantity: Number(lot.quantity),
        audience: lot.audience,
        sizeRange: lot.sizeRange || null,
        condition: lot.condition,
        askingPrice: Number(lot.askingPrice),
        photoIds: lot.photos.map((photo) => photo.id),
      })),
    })
  }

  if (receipt) {
    return <SellReceipt receipt={receipt} />
  }

  return (
    <>
      {/* Banda a sangre: la página arranca en color, sin espacio muerto bajo la cabecera. */}
      <section className="bg-ink-900 text-cream-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
          <p className="eyebrow mb-4 text-blush-200">Saldos y lotes de ropa</p>

          <h1 className="max-w-2xl text-4xl text-cream-50 sm:text-5xl lg:text-6xl">
            Cuéntanos qué trae tu lote y <span className="italic text-blush-200">a qué precio</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-300">
            Una ficha por paquete: cuántas prendas son, para quién y cuánto quieres por todo.
            Nosotras revisamos las fotos y te escribimos para acordar el siguiente paso.
          </p>

          <dl className="mt-10 grid gap-7 sm:grid-cols-3">
            {promises.map(({ Icon, title, body }) => (
              <div key={title}>
                <dt className="flex items-center gap-2.5 text-cream-50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream-50/10 text-blush-200">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="font-semibold">{title}</span>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-cream-400">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
        <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div className="min-w-0 space-y-10">
            {mutation.isError && (
              <InlineAlert>
                {getErrorMessage(mutation.error, 'No pudimos enviar tu solicitud.')}
              </InlineAlert>
            )}

            {/* ------------------------------------------------- tus datos */}
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl">Tus datos</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Sólo los usamos para responderte. No se publican en ningún sitio.
                </p>
              </div>

              <Input
                label="Nombre o negocio"
                value={seller.sellerName}
                onChange={(event) => setSellerField('sellerName', event.target.value)}
                error={sellerErrors.sellerName}
                autoComplete="name"
                required
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Correo"
                  type="email"
                  value={seller.sellerEmail}
                  onChange={(event) => setSellerField('sellerEmail', event.target.value)}
                  error={sellerErrors.sellerEmail}
                  hint="Ahí te llega nuestra respuesta."
                  autoComplete="email"
                  required
                />
                <Input
                  label="Teléfono o WhatsApp"
                  type="tel"
                  value={seller.sellerPhone}
                  onChange={(event) => setSellerField('sellerPhone', event.target.value)}
                  error={sellerErrors.sellerPhone}
                  autoComplete="tel"
                  required
                />
              </div>

              <Input
                label="Ciudad"
                value={seller.city}
                onChange={(event) => setSellerField('city', event.target.value)}
                error={sellerErrors.city}
                placeholder="Medellín"
                autoComplete="address-level2"
                required
              />
            </section>

            {/* ------------------------------------------------------ lotes */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl">Tus lotes</h2>
                  <p className="mt-1 text-sm text-ink-500">
                    Un paquete por ficha. Si tienes ropa de dama y de niño, sepáralas en dos
                    lotes: se valoran distinto.
                  </p>
                </div>
                <span className="eyebrow text-ink-500">
                  {lots.length} {lots.length === 1 ? 'lote' : 'lotes'}
                </span>
              </div>

              {lots.map((lot, index) => (
                <SellLotCard
                  key={lot.key}
                  lot={lot}
                  index={index}
                  errors={lotErrors[lot.key] ?? {}}
                  canRemove={lots.length > 1}
                  onChange={(patch) => patchLot(lot.key, patch)}
                  onRemove={() => removeLot(lot.key)}
                />
              ))}

              {lots.length < MAX_LOTS_PER_SUBMISSION && (
                <button
                  type="button"
                  onClick={addLot}
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-ink-800/20 py-5 text-sm font-semibold text-ink-600 transition-colors hover:border-blush-400 hover:bg-blush-50 hover:text-blush-700"
                >
                  <Plus className="size-4" aria-hidden />
                  Añadir otro lote
                </button>
              )}
            </section>

            <section className="space-y-5">
              <h2 className="text-2xl">¿Algo más?</h2>
              <Textarea
                label="Mensaje para nosotras (opcional)"
                value={seller.notes}
                onChange={(event) => setSellerField('notes', event.target.value)}
                placeholder="Cierro el local y necesito sacarlo rápido, puedo llevarlo yo misma, prefiero que me escriban por la tarde…"
              />
            </section>
          </div>

          {/* ------------------------------------------------------ resumen */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-6">
              <h2 className="mb-5 text-xl">Tu saldo</h2>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-500">Lotes</dt>
                  <dd className="tabular-nums text-ink-700">{lots.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Prendas en total</dt>
                  <dd className="tabular-nums text-ink-700">{garments}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Fotos subidas</dt>
                  <dd className="tabular-nums text-ink-700">{photoCount}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-ink-800/8 pt-3">
                  <dt className="eyebrow text-ink-600">Pides en total</dt>
                  <dd className="font-[family-name:var(--font-display)] text-2xl tabular-nums text-ink-900">
                    {formatPrice(total)}
                  </dd>
                </div>
              </dl>

              {averagePerGarment && (
                <p className="mt-2 text-right text-xs text-ink-500">
                  {formatPrice(averagePerGarment)} por prenda
                </p>
              )}

              <Button type="submit" size="lg" className="mt-6 w-full" isLoading={mutation.isPending}>
                Enviar solicitud
              </Button>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-500">
                <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Te damos un código de referencia al enviarla y te escribimos en cuanto la
                revisemos.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </>
  )
}

/** Pantalla de gracias. Sustituye al formulario para que no se envíe dos veces. */
function SellReceipt({ receipt }: { receipt: SellSubmissionReceipt }) {
  const isSingle = receipt.lotCount === 1

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-[1.5rem] border border-sage-300 bg-sage-100 px-7 py-12 text-center sm:px-12">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-sage-500 text-cream-50">
          <CheckCircle2 className="size-7" aria-hidden />
        </div>

        <p className="eyebrow mb-3 text-sage-700">Solicitud recibida</p>
        <h1 className="text-4xl">Gracias por darles otra vida</h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-ink-600">
          Ya tenemos {isSingle ? 'tu lote' : `tus ${receipt.lotCount} lotes`} de{' '}
          {receipt.totalGarments} prendas. {isSingle ? 'Lo revisamos' : 'Los revisamos'} y te
          escribimos al correo que nos dejaste con nuestra respuesta.
        </p>

        <dl className="mx-auto mt-9 grid max-w-sm gap-4 rounded-[var(--radius-card)] bg-cream-50 px-6 py-5 text-left">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="eyebrow text-ink-500">Referencia</dt>
            <dd className="font-[family-name:var(--font-display)] text-lg font-semibold tabular-nums text-ink-900">
              {receipt.referenceCode}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="eyebrow text-ink-500">Pediste en total</dt>
            <dd className="tabular-nums text-ink-700">{formatPrice(receipt.totalAskingPrice)}</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-ink-500">
          Guarda la referencia: es lo que necesitamos si nos escribes por tu solicitud.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/catalogo" className={buttonStyles('primary', 'md')}>
            Ver el catálogo
          </Link>
          <Link to="/" className={buttonStyles('secondary', 'md')}>
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
