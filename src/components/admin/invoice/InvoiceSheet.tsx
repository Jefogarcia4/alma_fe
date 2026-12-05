import clsx from 'clsx'
import seal from '@/assets/alma-seal-invoice.png'
import { amountInWords } from '@/lib/amountInWords'
import { formatDateOnly, formatPrice } from '@/lib/format'
import { invoiceText, type InvoiceView } from '@/lib/invoiceContent'

/**
 * La factura en pantalla, con el mismo diseño que el PDF. En el formulario sirve de vista
 * previa mientras se escribe; en el detalle, para revisarla antes de mandarla.
 */
export function InvoiceSheet({ view, className }: { view: InvoiceView; className?: string }) {
  const voided = view.status === 'Voided'
  const items = view.items.filter((item) => item.description.trim() || item.amount > 0)

  return (
    <article
      className={clsx(
        '@container relative overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 text-ink-700 shadow-[var(--shadow-soft)]',
        className,
      )}
      aria-label={`${invoiceText.title} ${view.invoiceNumber ?? 'en borrador'}`}
    >
      {voided && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[28deg] font-[family-name:var(--font-display)] text-8xl font-semibold uppercase text-blush-300/50"
        >
          {invoiceText.voided}
        </span>
      )}

      <header className="relative flex flex-col gap-4 bg-cream-200 px-6 py-5 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:px-8">
        <div className="flex items-center gap-3.5">
          <img src={seal} alt="" className="size-16 shrink-0 @2xl:size-[4.5rem]" />
          <div>
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-none text-ink-900">
              {invoiceText.storeName}
            </p>
            <p className="mt-1 text-[0.5625rem] font-bold uppercase tracking-[0.22em] text-ink-500">
              {invoiceText.storeTagline}
            </p>
            <p className="mt-2 text-xs text-ink-600">{invoiceText.storeLine}</p>
            <p className="text-xs text-ink-600">
              {invoiceText.whatsapp} · {invoiceText.instagram}
            </p>
          </div>
        </div>

        <div className="border-t border-ink-800/10 pt-3 @2xl:border-0 @2xl:pt-0 @2xl:text-right">
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.22em] text-blush-600">{invoiceText.title}</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-ink-900">
            {view.invoiceNumber ?? <span className="text-ink-500">Se asigna al emitir</span>}
          </p>
          <p className="mt-0.5 text-xs text-ink-600">{view.issuedOn ? formatDateOnly(view.issuedOn) : '—'}</p>
        </div>
      </header>
      <div className="relative h-1 bg-blush-500" />

      <div className="relative space-y-5 px-6 py-6 @2xl:px-8">
        <div className="grid gap-3 @xl:grid-cols-[3fr_2fr]">
          <section className="rounded-lg border border-cream-300 p-4">
            <h3 className="mb-1.5 text-[0.5625rem] font-bold uppercase tracking-[0.18em] text-blush-600">Cliente</h3>
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-ink-900">
              {view.customerName || invoiceText.anonymousCustomer}
            </p>
            {view.customerDocument && <p className="text-xs text-ink-600">C.C. / NIT: {view.customerDocument}</p>}
            {view.customerPhone && <p className="text-xs text-ink-600">Teléfono: {view.customerPhone}</p>}
            {view.customerEmail && <p className="break-all text-xs text-ink-600">Correo: {view.customerEmail}</p>}
          </section>

          <section className="rounded-lg border border-cream-300 p-4 text-xs">
            <h3 className="mb-1.5 text-[0.5625rem] font-bold uppercase tracking-[0.18em] text-blush-600">Resumen</h3>
            <dl className="space-y-1">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Fecha de venta</dt>
                <dd className="font-semibold text-ink-900">{view.issuedOn ? formatDateOnly(view.issuedOn) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Lotes</dt>
                <dd className="font-semibold text-ink-900">{items.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Estado</dt>
                <dd className={clsx('font-semibold', voided ? 'text-blush-700' : 'text-ink-900')}>
                  {voided ? invoiceText.voided : view.invoiceNumber ? 'Emitido' : 'Borrador'}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-ink-900 text-left text-[0.625rem] font-bold uppercase tracking-[0.16em] text-cream-100">
              <th scope="col" className="w-10 rounded-tl-md px-3 py-2.5">#</th>
              <th scope="col" className="px-3 py-2.5">Descripción del lote</th>
              <th scope="col" className="rounded-tr-md px-3 py-2.5 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={3} className="border-b border-cream-300 px-3 py-6 text-center text-xs text-ink-500">
                  Los lotes que agregues aparecen aquí.
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={index} className={clsx('border-b border-cream-300 align-top', index % 2 === 1 && 'bg-cream-100')}>
                  <td className="px-3 py-3 text-xs tabular-nums text-ink-500">{String(index + 1).padStart(2, '0')}</td>
                  <td className="whitespace-pre-line break-words px-3 py-3">{item.description || '—'}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-ink-900">
                    {formatPrice(item.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="grid gap-3 @lg:grid-cols-[1fr_auto]">
          <div className="rounded-lg bg-blush-100 p-4">
            <p className="mb-1 text-[0.5625rem] font-bold uppercase tracking-[0.18em] text-blush-600">Son</p>
            <p className="text-sm text-ink-700">{view.total > 0 ? amountInWords(view.total) : '—'}</p>
          </div>
          <div className="flex flex-col items-end justify-center rounded-lg bg-ink-900 px-5 py-4 @lg:min-w-52">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.18em] text-blush-300">Total a pagar</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tabular-nums text-cream-50">
              {formatPrice(view.total)}
            </p>
          </div>
        </div>

        {view.notes && (
          <div className="border-l-[3px] border-blush-500 pl-3">
            <p className="mb-1 text-[0.5625rem] font-bold uppercase tracking-[0.18em] text-blush-600">Notas</p>
            <p className="whitespace-pre-line text-sm">{view.notes}</p>
          </div>
        )}

        {voided && (
          <p className="rounded-lg border border-blush-300 bg-blush-100 px-4 py-3 text-sm text-blush-700">
            {invoiceText.voidedNotice(view.voidReason)}
          </p>
        )}
      </div>

      <footer className="relative flex flex-wrap items-end justify-between gap-2 border-t border-cream-300 bg-cream-100 px-6 py-4 @2xl:px-8">
        <div>
          <p className="font-[family-name:var(--font-display)] text-base text-ink-900">{invoiceText.thanks}</p>
          <p className="max-w-md text-[0.6875rem] text-ink-500">{invoiceText.footnote}</p>
        </div>
      </footer>
    </article>
  )
}
