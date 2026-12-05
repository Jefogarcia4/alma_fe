import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Pencil, QrCode, ReceiptText, Search, Trash2, UserPlus, Users, X } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { Customer, CustomerRequest } from '@/api/types'
import { RegistrationQrPanel } from '@/components/admin/customers/RegistrationQrPanel'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input, Textarea } from '@/components/ui/Field'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatDateOnly, formatPrice } from '@/lib/format'
import { looksLikeEmail } from '@/lib/invoiceContent'

interface FormState {
  name: string
  documentNumber: string
  phone: string
  email: string
  notes: string
}

const emptyForm: FormState = { name: '', documentNumber: '', phone: '', email: '', notes: '' }

const toFormState = (customer: Customer): FormState => ({
  name: customer.name,
  documentNumber: customer.documentNumber ?? '',
  phone: customer.phone ?? '',
  email: customer.email ?? '',
  notes: customer.notes ?? '',
})

function CustomerForm({ editing, onCancelEdit }: { editing: Customer | null; onCancelEdit: () => void }) {
  const [form, setForm] = useState<FormState>(() => (editing ? toFormState(editing) : emptyForm))
  const [saved, setSaved] = useState<Customer | null>(null)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (payload: CustomerRequest) =>
      editing ? adminApi.updateCustomer(editing.id, payload) : adminApi.createCustomer(payload),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })

      if (editing) {
        onCancelEdit()
        return
      }

      setForm(emptyForm)
      setSaved(customer)
    },
  })

  const update = (patch: Partial<FormState>) => {
    setForm((previous) => ({ ...previous, ...patch }))
    setSaved(null)
  }

  const emailInvalid = form.email.trim() !== '' && !looksLikeEmail(form.email)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (emailInvalid) return
    mutation.mutate({
      name: form.name.trim(),
      documentNumber: form.documentNumber.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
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
          <h2 className="text-2xl">{editing ? 'Editar cliente' : 'Nuevo cliente'}</h2>
          <p className="mt-1 text-xs text-ink-500">
            {editing
              ? 'Las facturas ya emitidas conservan los datos con que salieron.'
              : 'Solo el nombre es obligatorio.'}
          </p>
        </div>
        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancelar la edición"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </header>

      <Input
        label="Nombre"
        value={form.name}
        onChange={(e) => update({ name: e.target.value })}
        placeholder="Nombre o negocio"
        maxLength={120}
        required
      />
      <Input
        label="Cédula o NIT (opcional)"
        value={form.documentNumber}
        onChange={(e) => update({ documentNumber: e.target.value })}
        inputMode="numeric"
        maxLength={20}
        hint="Con o sin puntos, da igual."
      />
      <Input
        label="Teléfono (opcional)"
        type="tel"
        value={form.phone}
        onChange={(e) => update({ phone: e.target.value })}
        maxLength={30}
      />
      <Input
        label="Correo (opcional)"
        type="email"
        inputMode="email"
        value={form.email}
        onChange={(e) => update({ email: e.target.value })}
        placeholder="cliente@correo.com"
        maxLength={200}
        error={emailInvalid ? 'Revisa el correo: le falta algo (ej: nombre@gmail.com).' : undefined}
        hint="Ahí le llegan los comprobantes."
      />
      <Textarea
        label="Notas (opcional)"
        value={form.notes}
        onChange={(e) => update({ notes: e.target.value })}
        placeholder="Ciudad, qué suele llevar, cómo paga…"
        maxLength={500}
        className="min-h-20"
      />

      {mutation.isError && <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo guardar el cliente.')}</InlineAlert>}

      {saved && !mutation.isError && (
        <InlineAlert tone="success">
          {saved.name} quedó guardado.{' '}
          <Link to={`/admin/facturacion/nueva?cliente=${saved.id}`} className="font-semibold underline underline-offset-4">
            Facturarle ahora
          </Link>
        </InlineAlert>
      )}

      <div className="flex gap-3">
        <Button type="submit" isLoading={mutation.isPending} disabled={emailInvalid} className="flex-1">
          {editing ? 'Guardar cambios' : 'Guardar cliente'}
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

function CustomerRow({ customer, isEditing, onEdit }: { customer: Customer; isEditing: boolean; onEdit: () => void }) {
  const [pendingDelete, setPendingDelete] = useState(false)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteCustomer(customer.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  const contact = [customer.documentNumber && `C.C. ${customer.documentNumber}`, customer.phone].filter(Boolean).join(' · ')

  return (
    <li className={isEditing ? 'bg-blush-50/60' : undefined}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4">
        <div className="w-full min-w-0 sm:w-auto sm:flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-sm font-semibold text-ink-900">{customer.name}</p>
            {customer.source === 'SelfRegistered' && (
              <span className="shrink-0">
                <Badge tone="sage">Registro en línea</Badge>
              </span>
            )}
          </div>
          <p className="truncate text-xs text-ink-600">{contact || 'Sin cédula ni teléfono'}</p>
          {customer.email && <p className="truncate text-xs text-ink-600">{customer.email}</p>}
          <p className="mt-0.5 text-xs text-ink-500">
            {customer.invoiceCount === 0
              ? 'Sin compras todavía'
              : `${customer.invoiceCount} ${customer.invoiceCount === 1 ? 'factura' : 'facturas'} · ${formatPrice(customer.totalBilled)}${
                  customer.lastInvoiceOn ? ` · última el ${formatDateOnly(customer.lastInvoiceOn)}` : ''
                }`}
          </p>
          {customer.notes && <p className="mt-1 text-xs italic text-ink-500">{customer.notes}</p>}
        </div>

        {pendingDelete ? (
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <span className="text-xs text-ink-600">Sus facturas se conservan.</span>
            <Button size="sm" variant="danger" isLoading={deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>
              Borrar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPendingDelete(false)}>
              No
            </Button>
          </div>
        ) : (
          <div className="flex shrink-0 flex-wrap items-center gap-1">
            <Link to={`/admin/facturacion/nueva?cliente=${customer.id}`} className={buttonStyles('primary', 'sm')}>
              <ReceiptText className="size-4" aria-hidden />
              Facturar
            </Link>
            {customer.invoiceCount > 0 && (
              <Link to={`/admin/facturacion?cliente=${customer.id}`} className={buttonStyles('ghost', 'sm')}>
                Ver facturas
              </Link>
            )}
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Editar a ${customer.name}`}
              className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
            >
              <Pencil className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(true)}
              aria-label={`Borrar a ${customer.name}`}
              className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-blush-50 hover:text-blush-700"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {deleteMutation.isError && (
        <div className="px-4 pb-3">
          <InlineAlert>{getErrorMessage(deleteMutation.error, 'No se pudo borrar.')}</InlineAlert>
        </div>
      )}
    </li>
  )
}

/** Libreta de clientes mayoristas: para volver a facturarles sin teclear sus datos. */
export function AdminCustomersPage() {
  const [editing, setEditing] = useState<Customer | null>(null)
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [showQr, setShowQr] = useState(false)

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['admin', 'customers', 'list', { search, page }],
    queryFn: () => adminApi.listCustomers({ search: search || undefined, page }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-blush-600">Al por mayor</p>
          <h1 className="text-4xl">Clientes</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Quien compra costales y vuelve. Búscalo aquí o desde la factura y sus datos se llenan solos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={showQr ? 'primary' : 'secondary'}
            onClick={() => setShowQr((v) => !v)}
            aria-expanded={showQr}
            leftIcon={<QrCode className="size-4" aria-hidden />}
          >
            Registro con QR
          </Button>
          <Link to="/admin/facturacion" className={buttonStyles('secondary')}>
            <ReceiptText className="size-4" aria-hidden />
            Facturación
          </Link>
        </div>
      </header>

      {showQr && <RegistrationQrPanel onClose={() => setShowQr(false)} />}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-8">
          <CustomerForm key={editing?.id ?? 'nuevo'} editing={editing} onCancelEdit={() => setEditing(null)} />
        </div>

        <section className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSearch(searchInput.trim())
              setPage(1)
            }}
            className="relative w-full sm:w-80"
            role="search"
          >
            <label htmlFor="customer-search" className="sr-only">
              Buscar clientes
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
              aria-hidden
            />
            <input
              id="customer-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Nombre, cédula, teléfono o correo"
              className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
            />
          </form>

          {error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : data && data.items.length === 0 ? (
            <EmptyState
              title={search ? 'Ningún cliente coincide' : 'Todavía no hay clientes'}
              description={
                search
                  ? 'Prueba con otra parte del nombre, la cédula o el teléfono.'
                  : 'Guarda el primero con el formulario, o marca «Guardar como cliente» al facturar.'
              }
              icon={search ? <Users className="size-6" aria-hidden /> : <UserPlus className="size-6" aria-hidden />}
            />
          ) : (
            <>
              <ul
                className={`divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 transition-opacity ${
                  isFetching ? 'opacity-60' : ''
                }`}
              >
                {data?.items.map((customer) => (
                  <CustomerRow
                    key={customer.id}
                    customer={customer}
                    isEditing={editing?.id === customer.id}
                    onEdit={() => {
                      setEditing(customer)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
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
    </div>
  )
}
