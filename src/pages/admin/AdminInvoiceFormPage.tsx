import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Mail, Plus, Trash2, UserRound, X } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { Customer } from '@/api/types'
import { CustomerPicker } from '@/components/admin/invoice/CustomerPicker'
import { InvoiceSheet } from '@/components/admin/invoice/InvoiceSheet'
import { MoneyInput } from '@/components/admin/invoice/MoneyInput'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { formatPrice, todayIso } from '@/lib/format'
import { looksLikeEmail, type InvoiceView } from '@/lib/invoiceContent'

interface ItemRow {
  /** Clave estable para React: el índice cambia al quitar un lote del medio. */
  key: number
  description: string
  /** Solo dígitos, como los guarda <MoneyInput />. */
  amount: string
}

let nextKey = 1
const newRow = (): ItemRow => ({ key: nextKey++, description: '', amount: '' })

const isBlank = (row: ItemRow) => !row.description.trim() && !row.amount
const isComplete = (row: ItemRow) => row.description.trim() !== '' && Number(row.amount) > 0

/** Tarjeta de sección del formulario. */
function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5">
      <header>
        <h2 className="text-xl">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-ink-500">{hint}</p>}
      </header>
      {children}
    </section>
  )
}

/**
 * Factura rápida de venta al por mayor: cliente (opcional), lotes con su valor y listo.
 * Mientras se escribe, a la derecha se ve la factura tal como saldrá en el PDF.
 */
export function AdminInvoiceFormPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const presetId = params.get('cliente')

  // Si se llega desde la ficha de un cliente, la factura arranca con él elegido.
  const { data: preset } = useQuery({
    queryKey: ['admin', 'customers', 'detail', presetId],
    queryFn: () => adminApi.getCustomer(presetId!),
    enabled: presetId !== null,
  })

  // undefined: todavía no se ha tocado, manda el cliente de la URL.
  const [picked, setPicked] = useState<Customer | null | undefined>(undefined)
  const customer = picked === undefined ? (preset ?? null) : picked

  const [manual, setManual] = useState({ name: '', document: '', phone: '', email: '' })
  const [saveCustomer, setSaveCustomer] = useState(false)
  // Marcada de entrada: si hay a qué correo mandarlo, lo normal es mandarlo.
  const [sendEmail, setSendEmail] = useState(true)
  const [items, setItems] = useState<ItemRow[]>(() => [newRow()])
  const [focusKey, setFocusKey] = useState<number | null>(null)
  const [issuedOn, setIssuedOn] = useState(todayIso())
  const [notes, setNotes] = useState('')

  const filled = items.filter((row) => !isBlank(row))
  const incomplete = filled.filter((row) => !isComplete(row))
  const total = filled.reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  const manualEmail = manual.email.trim()
  const emailInvalid = !customer && manualEmail !== '' && !looksLikeEmail(manualEmail)
  const recipient = customer ? customer.email : looksLikeEmail(manualEmail) ? manualEmail : null
  const willEmail = sendEmail && recipient !== null
  const canSubmit = filled.length > 0 && incomplete.length === 0 && !emailInvalid

  const mutation = useMutation({
    mutationFn: adminApi.createInvoice,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })
      // El correo lo manda la página de la factura: es la que arma el PDF.
      navigate(`/admin/facturacion/${created.id}`, { state: { justCreated: true, sendEmail: willEmail } })
    },
  })

  const updateRow = (key: number, patch: Partial<ItemRow>) =>
    setItems((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)))

  const addRow = () => {
    const row = newRow()
    setItems((rows) => [...rows, row])
    setFocusKey(row.key)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return

    mutation.mutate({
      customerId: customer?.id ?? null,
      customerName: customer ? null : manual.name.trim() || null,
      customerDocument: customer ? null : manual.document.trim() || null,
      customerPhone: customer ? null : manual.phone.trim() || null,
      customerEmail: customer ? null : manualEmail || null,
      saveCustomer: !customer && saveCustomer && manual.name.trim() !== '',
      issuedOn,
      notes: notes.trim() || null,
      items: filled.map((row) => ({ description: row.description.trim(), amount: Number(row.amount) })),
    })
  }

  const preview: InvoiceView = {
    invoiceNumber: null,
    issuedOn,
    status: 'Issued',
    customerName: customer?.name ?? (manual.name.trim() || null),
    customerDocument: customer?.documentNumber ?? (manual.document.trim() || null),
    customerPhone: customer?.phone ?? (manual.phone.trim() || null),
    customerEmail: customer ? customer.email : manualEmail || null,
    notes: notes.trim() || null,
    items: filled.map((row) => ({ description: row.description, amount: Number(row.amount) || 0 })),
    total,
    voidReason: null,
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/admin/facturacion"
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Facturación
          </Link>
          <h1 className="text-4xl">Nueva factura</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Section
            title="Cliente"
            hint="Opcional. Sin datos, la factura sale a nombre de «Consumidor final»."
          >
            {customer ? (
              <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-blush-300 bg-blush-50 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-700">
                  <UserRound className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-900">{customer.name}</p>
                  <p className="text-sm text-ink-600">
                    {[customer.documentNumber && `C.C. ${customer.documentNumber}`, customer.phone]
                      .filter(Boolean)
                      .join(' · ') || 'Sin cédula ni teléfono'}
                  </p>
                  <p className="break-all text-sm text-ink-600">
                    {customer.email ?? (
                      <span className="text-ink-500">Sin correo: agrégalo en Clientes para enviarle el comprobante</span>
                    )}
                  </p>
                  {customer.invoiceCount > 0 && (
                    <p className="mt-1 text-xs text-ink-500">
                      {customer.invoiceCount} {customer.invoiceCount === 1 ? 'factura' : 'facturas'} ·{' '}
                      {formatPrice(customer.totalBilled)} en compras
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPicked(null)}
                  aria-label="Quitar el cliente"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-blush-100 hover:text-ink-900"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            ) : (
              <>
                <CustomerPicker onSelect={(selected) => setPicked(selected)} />

                <div className="flex items-center gap-3 text-xs text-ink-500">
                  <span className="h-px flex-1 bg-ink-800/10" />o escribe sus datos
                  <span className="h-px flex-1 bg-ink-800/10" />
                </div>

                <Input
                  label="Nombre"
                  value={manual.name}
                  onChange={(e) => setManual((m) => ({ ...m, name: e.target.value }))}
                  placeholder="Nombre o negocio"
                  maxLength={120}
                  autoComplete="off"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Cédula o NIT"
                    value={manual.document}
                    onChange={(e) => setManual((m) => ({ ...m, document: e.target.value }))}
                    inputMode="numeric"
                    maxLength={20}
                    autoComplete="off"
                  />
                  <Input
                    label="Teléfono"
                    type="tel"
                    value={manual.phone}
                    onChange={(e) => setManual((m) => ({ ...m, phone: e.target.value }))}
                    maxLength={30}
                    autoComplete="off"
                  />
                </div>
                <Input
                  label="Correo"
                  type="email"
                  inputMode="email"
                  value={manual.email}
                  onChange={(e) => setManual((m) => ({ ...m, email: e.target.value }))}
                  placeholder="cliente@correo.com"
                  maxLength={200}
                  autoComplete="off"
                  error={emailInvalid ? 'Revisa el correo: le falta algo (ej: nombre@gmail.com).' : undefined}
                  hint="Para enviarle el comprobante en PDF."
                />

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700">
                  <input
                    type="checkbox"
                    checked={saveCustomer}
                    onChange={(e) => setSaveCustomer(e.target.checked)}
                    disabled={!manual.name.trim()}
                    className="size-4 accent-ink-900 disabled:opacity-40"
                  />
                  <span className={manual.name.trim() ? '' : 'text-ink-500'}>
                    Guardar como cliente para la próxima venta
                  </span>
                </label>
              </>
            )}

            {recipient && (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-100 p-3 text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-ink-900"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-semibold text-ink-900">
                    <Mail className="size-4" aria-hidden />
                    Enviar el comprobante a su correo
                  </span>
                  <span className="block break-all text-xs text-ink-500">Sale a {recipient} apenas se emita.</span>
                </span>
              </label>
            )}
          </Section>

          <Section title="Lotes" hint="Qué se vendió y por cuánto. Un renglón por lote.">
            {/* Encabezados una sola vez: cada campo lleva además su aria-label. */}
            <div className="hidden gap-2 sm:grid sm:grid-cols-[1.25rem_minmax(0,1fr)_11rem_2.5rem]" aria-hidden>
              <span className="eyebrow col-start-2 text-ink-600">Descripción del lote</span>
              <span className="eyebrow text-ink-600">Valor de venta</span>
            </div>

            <ol className="space-y-4 sm:-mt-2 sm:space-y-3">
              {items.map((row, index) => (
                <li
                  key={row.key}
                  className="grid grid-cols-[1.25rem_minmax(0,1fr)_2.5rem] items-start gap-2 sm:grid-cols-[1.25rem_minmax(0,1fr)_11rem_2.5rem]"
                >
                  <span className="mt-3.5 text-xs tabular-nums text-ink-500">{index + 1}.</span>
                  <div className="min-w-0">
                    {/* Crece con el texto: una descripción larga se lee entera, no recortada. */}
                    <Textarea
                      aria-label={`Descripción del lote ${index + 1}`}
                      value={row.description}
                      onChange={(e) => updateRow(row.key, { description: e.target.value })}
                      placeholder="Ej: 3 costales de ropa de dama, primera"
                      maxLength={300}
                      rows={1}
                      autoFocus={row.key === focusKey}
                      className="min-h-12 resize-none [field-sizing:content]"
                    />
                  </div>
                  <div className="col-start-2 sm:col-start-auto">
                    <MoneyInput
                      aria-label={`Valor del lote ${index + 1}`}
                      value={row.amount}
                      onValueChange={(amount) => updateRow(row.key, { amount })}
                      placeholder="Valor de venta"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setItems((rows) => rows.filter((r) => r.key !== row.key))}
                    disabled={items.length === 1}
                    aria-label={`Quitar el lote ${index + 1}`}
                    className="col-start-3 row-start-1 mt-1 flex size-10 items-center justify-center rounded-full text-ink-500 sm:col-start-4 transition-colors hover:bg-blush-50 hover:text-blush-700 disabled:invisible"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ol>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={addRow}
              disabled={items.length >= 50}
              leftIcon={<Plus className="size-4" aria-hidden />}
            >
              Agregar lote
            </Button>
          </Section>

          <Section title="Detalles">
            <Input
              label="Fecha de venta"
              type="date"
              value={issuedOn}
              max={todayIso()}
              onChange={(e) => setIssuedOn(e.target.value)}
              required
            />
            <Textarea
              label="Nota en la factura (opcional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Forma de pago, fecha de entrega, condiciones…"
              maxLength={500}
              className="min-h-20"
            />
          </Section>

          {/* Barra de cierre: el total siempre a la vista junto al botón que lo emite. */}
          <div className="sticky bottom-0 z-10 -mx-5 border-t border-ink-800/10 bg-cream-100/95 px-5 py-4 backdrop-blur lg:-mx-8 lg:px-8 xl:static xl:mx-0 xl:rounded-[var(--radius-card)] xl:border xl:bg-cream-50 xl:px-5">
            {incomplete.length > 0 && (
              <div className="mb-3">
                <InlineAlert>A un lote le falta la descripción o el valor.</InlineAlert>
              </div>
            )}
            {mutation.isError && (
              <div className="mb-3">
                <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo emitir la factura.')}</InlineAlert>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow text-ink-500">Total</p>
                <p className="font-[family-name:var(--font-display)] text-3xl tabular-nums text-ink-900" aria-live="polite">
                  {formatPrice(total)}
                </p>
              </div>
              <Button type="submit" size="lg" isLoading={mutation.isPending} disabled={!canSubmit}>
                {willEmail ? 'Emitir y enviar' : 'Emitir factura'}
              </Button>
            </div>
          </div>
        </form>

        <aside className="hidden xl:sticky xl:top-8 xl:block" aria-label="Vista previa de la factura">
          <p className="eyebrow mb-3 text-ink-500">Vista previa</p>
          <InvoiceSheet view={preview} />
        </aside>
      </div>
    </div>
  )
}
