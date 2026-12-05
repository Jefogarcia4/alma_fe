import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Ban, Eye, FileDown, Mail, MailCheck, ReceiptText, Share2 } from 'lucide-react'
import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { Invoice } from '@/api/types'
import { InvoiceSheet } from '@/components/admin/invoice/InvoiceSheet'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input } from '@/components/ui/Field'
import { ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatDateTime, formatPrice } from '@/lib/format'
import { invoiceFileName, looksLikeEmail, toInvoiceView } from '@/lib/invoiceContent'
import { canShareFiles, downloadBlob, generateInvoicePdf, shareInvoicePdf } from '@/lib/invoiceFiles'

/** Se pregunta una vez: no cambia mientras la página está abierta. */
const shareSupported = canShareFiles()

function VoidPanel({ invoice, onDone }: { invoice: Invoice; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => adminApi.voidInvoice(invoice.id, reason.trim() || null),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'invoices', 'detail', invoice.id], updated)
      queryClient.invalidateQueries({ queryKey: ['admin'] })
      onDone()
    },
  })

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-blush-300 bg-blush-50 p-4">
      <p className="text-sm text-ink-700">
        La factura <strong>{invoice.invoiceNumber}</strong> quedará anulada: sigue en el historial, pero deja de
        contar como venta. No se puede deshacer.
      </p>
      <Input
        label="Motivo (opcional)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Ej: valor mal escrito, se emitió otra"
        maxLength={300}
      />
      {mutation.isError && <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo anular.')}</InlineAlert>}
      <div className="flex gap-2">
        <Button variant="danger" size="sm" isLoading={mutation.isPending} onClick={() => mutation.mutate()}>
          Anular factura
        </Button>
        <Button variant="ghost" size="sm" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}

/** Envío del comprobante al correo del cliente, con el último envío a la vista. */
function EmailPanel({
  invoice,
  canSend,
  isSending,
  error,
  onSend,
}: {
  invoice: Invoice
  canSend: boolean
  isSending: boolean
  error: unknown
  onSend: (to: string) => void
}) {
  const [to, setTo] = useState(invoice.emailedTo ?? invoice.customerEmail ?? '')
  const valid = looksLikeEmail(to)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (valid && canSend) onSend(to.trim())
  }

  return (
    <section
      aria-labelledby="invoice-email-title"
      className="space-y-3 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
            invoice.emailedTo ? 'bg-sage-100 text-sage-700' : 'bg-blush-100 text-blush-700'
          }`}
        >
          {invoice.emailedTo ? <MailCheck className="size-5" aria-hidden /> : <Mail className="size-5" aria-hidden />}
        </span>
        <div className="min-w-0">
          <h2 id="invoice-email-title" className="text-lg">
            Enviar por correo
          </h2>
          <p className="break-words text-sm text-ink-600" aria-live="polite">
            {isSending
              ? 'Enviando el comprobante…'
              : invoice.emailedTo && invoice.emailedAtUtc
                ? `Enviado a ${invoice.emailedTo} el ${formatDateTime(invoice.emailedAtUtc)}`
                : 'Le llega con el PDF adjunto y los datos de la compra.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <Input
            type="email"
            inputMode="email"
            aria-label="Correo del cliente"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="cliente@correo.com"
            maxLength={200}
            autoComplete="off"
          />
        </div>
        <Button
          type="submit"
          variant={invoice.emailedTo ? 'secondary' : 'primary'}
          isLoading={isSending}
          disabled={!canSend || !valid}
          leftIcon={<Mail className="size-4" aria-hidden />}
          className="sm:min-h-[2.875rem]"
        >
          {invoice.emailedTo ? 'Reenviar' : 'Enviar'}
        </Button>
      </form>

      {error !== null && <InlineAlert>{getErrorMessage(error, 'No se pudo enviar el correo.')}</InlineAlert>}
    </section>
  )
}

export function AdminInvoiceDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const routeState = location.state as { justCreated?: boolean; sendEmail?: boolean } | null
  const justCreated = routeState?.justCreated === true
  // Se lee una vez: la marca se borra del historial en cuanto arranca el envío.
  const [autoEmail] = useState(routeState?.sendEmail === true)
  const [confirmVoid, setConfirmVoid] = useState(false)
  const [shareError, setShareError] = useState<string | null>(null)

  const { data: invoice, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'invoices', 'detail', id],
    queryFn: () => adminApi.getInvoice(id),
  })

  // El PDF se arma apenas llega la factura, no al pulsar el botón: así «Compartir» abre
  // el menú del teléfono en el mismo clic, que es lo que exige el navegador.
  const pdf = useQuery({
    queryKey: ['invoice-pdf', id, invoice?.status],
    queryFn: () => generateInvoicePdf(toInvoiceView(invoice!)),
    enabled: invoice !== undefined,
    staleTime: Infinity,
    gcTime: 5 * 60_000,
    retry: false,
  })

  const emailMutation = useMutation({
    mutationFn: ({ blob, to }: { blob: Blob; to: string | null }) => adminApi.sendInvoiceEmail(id, blob, to),
    onSuccess: (result) => {
      queryClient.setQueryData<Invoice>(['admin', 'invoices', 'detail', id], (old) => old && { ...old, ...result })
      // Si la ficha del cliente no tenía correo, el servidor le guardó este.
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
    },
  })
  const { mutate: sendEmail } = emailMutation

  // Recién emitida con «Enviar a su correo»: sale sola en cuanto el PDF está listo.
  const autoEmailStarted = useRef(false)
  useEffect(() => {
    if (!autoEmail || autoEmailStarted.current || !pdf.data || invoice?.status !== 'Issued') return
    autoEmailStarted.current = true
    // Sin la marca en el historial, recargar la página no vuelve a mandar el correo.
    navigate(location.pathname, { replace: true, state: { justCreated: true } })
    sendEmail({ blob: pdf.data, to: null })
  }, [autoEmail, pdf.data, invoice?.status, navigate, location.pathname, sendEmail])

  if (error) {
    return <ErrorState message={getErrorMessage(error, 'No se pudo cargar la factura.')} onRetry={() => refetch()} />
  }

  if (isLoading || !invoice) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[36rem] w-full" />
      </div>
    )
  }

  const view = toInvoiceView(invoice)
  const fileName = invoiceFileName(view)
  const voided = invoice.status === 'Voided'

  const shareText = `Hola${invoice.customerName ? ` ${invoice.customerName.split(' ')[0]}` : ''}, te comparto el comprobante de venta ${invoice.invoiceNumber} de Alma por ${formatPrice(invoice.total)}. ¡Gracias por tu compra!`

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-4">
        <Link
          to="/admin/facturacion"
          className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Facturación
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl">{invoice.invoiceNumber}</h1>
              {voided && <Badge tone="blush">Anulada</Badge>}
            </div>
            <p className="mt-1 text-sm text-ink-500">
              {invoice.customerName ?? 'Consumidor final'} · {formatPrice(invoice.total)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => pdf.data && downloadBlob(pdf.data, fileName)}
              isLoading={pdf.isLoading}
              disabled={!pdf.data}
              leftIcon={<FileDown className="size-4" aria-hidden />}
            >
              Descargar PDF
            </Button>

            {shareSupported && (
              <Button
                variant="secondary"
                disabled={!pdf.data}
                onClick={() => {
                  if (!pdf.data) return
                  setShareError(null)
                  shareInvoicePdf(pdf.data, fileName, shareText).catch(() =>
                    setShareError('No se pudo abrir el menú de compartir. Descarga el PDF y envíalo a mano.'),
                  )
                }}
                leftIcon={<Share2 className="size-4" aria-hidden />}
              >
                Compartir
              </Button>
            )}

            {!shareSupported && (
              <Button
                variant="secondary"
                disabled={!pdf.data}
                onClick={() => pdf.data && window.open(URL.createObjectURL(pdf.data), '_blank', 'noopener')}
                leftIcon={<Eye className="size-4" aria-hidden />}
              >
                Ver PDF
              </Button>
            )}
          </div>
        </div>
      </header>

      {justCreated && !voided && (
        <InlineAlert tone="success">
          {autoEmail && emailMutation.isSuccess
            ? `Factura emitida y enviada a ${invoice.emailedTo}.`
            : autoEmail && !emailMutation.isError
              ? 'Factura emitida. Enviando el comprobante a su correo…'
              : `Factura emitida. Descarga el PDF${shareSupported ? ' o compártelo por WhatsApp' : ''} para enviárselo al cliente.`}
        </InlineAlert>
      )}

      {pdf.isError && <InlineAlert>{getErrorMessage(pdf.error, 'No se pudo generar el PDF.')}</InlineAlert>}
      {shareError && <InlineAlert>{shareError}</InlineAlert>}

      {!voided && (
        <EmailPanel
          invoice={invoice}
          canSend={pdf.data !== undefined}
          isSending={emailMutation.isPending}
          error={emailMutation.error}
          onSend={(to) => pdf.data && sendEmail({ blob: pdf.data, to })}
        />
      )}

      <InvoiceSheet view={view} />

      <div className="flex flex-wrap items-start justify-between gap-4 border-t border-ink-800/10 pt-5">
        <p className="text-xs text-ink-500">
          Emitida el {formatDateTime(invoice.createdAtUtc)}
          {invoice.voidedAtUtc && ` · anulada el ${formatDateTime(invoice.voidedAtUtc)}`}
        </p>

        <div className="flex flex-wrap gap-2">
          {invoice.customerId && (
            <Link
              to={`/admin/facturacion/nueva?cliente=${invoice.customerId}`}
              className={buttonStyles('secondary', 'sm')}
            >
              <ReceiptText className="size-4" aria-hidden />
              Nueva factura para este cliente
            </Link>
          )}
          {!voided && !confirmVoid && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmVoid(true)}
              leftIcon={<Ban className="size-4" aria-hidden />}
              className="hover:bg-blush-50 hover:text-blush-700"
            >
              Anular
            </Button>
          )}
        </div>
      </div>

      {confirmVoid && !voided && <VoidPanel invoice={invoice} onDone={() => setConfirmVoid(false)} />}
    </div>
  )
}
