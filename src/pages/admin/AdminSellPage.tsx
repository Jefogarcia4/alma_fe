import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { SellSubmissionStatus, SellSubmissionSummary } from '@/api/types'
import { SellAudienceBadge, SellConditionBadge, SellStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Field'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'
import { formatDateTime, formatPrice } from '@/lib/format'
import { sellStatusLabels } from '@/lib/sellLabels'

/** Transiciones válidas. Debe coincidir con SellSubmission.TransitionTo del dominio. */
const nextStatuses: Record<SellSubmissionStatus, SellSubmissionStatus[]> = {
  Pending: ['InReview', 'Accepted', 'Rejected'],
  InReview: ['Accepted', 'Rejected'],
  Accepted: ['Closed', 'Rejected'],
  Rejected: [],
  Closed: [],
}

function SubmissionRow({ submission }: { submission: SellSubmissionSummary }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [reviewNotes, setReviewNotes] = useState('')
  const [nextStatus, setNextStatus] = useState<SellSubmissionStatus | ''>('')
  const queryClient = useQueryClient()

  // El detalle sólo se pide al desplegar: el listado ya trae lo que se ve de un vistazo.
  const { data: detail, isLoading } = useQuery({
    queryKey: ['admin', 'sell', submission.id],
    queryFn: () => adminApi.getSellSubmission(submission.id),
    enabled: isExpanded,
  })

  const statusMutation = useMutation({
    mutationFn: () =>
      adminApi.updateSellSubmissionStatus(
        submission.id,
        nextStatus as SellSubmissionStatus,
        reviewNotes.trim() || null,
      ),
    onSuccess: () => {
      // La nota ya queda guardada y visible arriba; dejarla en el campo invitaría a
      // reenviarla en el siguiente cambio de estado.
      setNextStatus('')
      setReviewNotes('')
      queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteSellSubmission(submission.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  const transitions = nextStatuses[submission.status]

  return (
    <li>
      <div className="flex flex-wrap items-center gap-4 px-4 py-4">
        <button
          type="button"
          onClick={() => setIsExpanded((open) => !open)}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <ChevronDown
            className={`size-4 shrink-0 text-ink-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            aria-hidden
          />

          <div className="size-11 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream-200">
            {submission.coverPhotoUrl && (
              <img
                src={submission.coverPhotoUrl}
                alt=""
                className="size-full object-cover"
                loading="lazy"
              />
            )}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-ink-800">{submission.referenceCode}</p>
            <p className="truncate text-xs text-ink-500">
              {submission.sellerName} · {submission.city} ·{' '}
              {formatDateTime(submission.createdAtUtc)}
            </p>
          </div>
        </button>

        <SellStatusBadge status={submission.status} />

        <span className="text-xs tabular-nums text-ink-500">
          {submission.lotCount} {submission.lotCount === 1 ? 'lote' : 'lotes'} ·{' '}
          {submission.totalGarments} prendas
        </span>

        <span className="text-sm tabular-nums text-ink-800">
          {formatPrice(submission.totalAskingPrice)}
        </span>
      </div>

      {isExpanded && (
        <div className="space-y-6 border-t border-ink-800/8 bg-cream-100/60 px-4 py-5">
          {isLoading && <Skeleton className="h-40" />}

          {detail && (
            <>
              <div className="grid gap-6 sm:grid-cols-[1fr_240px]">
                <div className="space-y-4">
                  <h4 className="eyebrow text-ink-500">Lotes ofrecidos</h4>

                  <ul className="space-y-4">
                    {detail.lots.map((lot) => (
                      <li
                        key={lot.id}
                        className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-4"
                      >
                        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink-800">{lot.title}</p>
                            <p className="text-xs text-ink-500">
                              {lot.quantity} prendas
                              {lot.sizeRange && ` · Tallas ${lot.sizeRange}`}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <SellAudienceBadge audience={lot.audience} />
                              <SellConditionBadge condition={lot.condition} />
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-sm tabular-nums text-ink-900">
                              {formatPrice(lot.askingPrice)}
                            </p>
                            {/* El precio por prenda es con el que se decide si el lote sale. */}
                            <p className="text-xs tabular-nums text-ink-500">
                              {formatPrice(Math.round(lot.pricePerGarment))} c/u
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {lot.photos.map((photo) => (
                            <a
                              key={photo.id}
                              href={photo.url}
                              target="_blank"
                              rel="noreferrer"
                              className="size-20 overflow-hidden rounded-[var(--radius-card)] bg-cream-200 transition-opacity hover:opacity-80"
                            >
                              <img
                                src={photo.url}
                                alt={`Foto del lote ${lot.title}`}
                                className="size-full object-cover"
                                loading="lazy"
                              />
                            </a>
                          ))}
                        </div>

                        {lot.description && (
                          <p className="mt-3 text-xs leading-relaxed text-ink-600">
                            {lot.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <h4 className="eyebrow mb-2 text-ink-500">Contacto</h4>
                    <p className="text-ink-700">{detail.sellerName}</p>
                    <a
                      href={`mailto:${detail.sellerEmail}`}
                      className="block break-all text-blush-700 underline underline-offset-2"
                    >
                      {detail.sellerEmail}
                    </a>
                    <a
                      href={`tel:${detail.sellerPhone}`}
                      className="block text-blush-700 underline underline-offset-2"
                    >
                      {detail.sellerPhone}
                    </a>
                    <p className="mt-1 text-ink-500">{detail.city}</p>
                  </div>

                  {detail.notes && (
                    <div>
                      <h4 className="eyebrow mb-2 text-ink-500">Su mensaje</h4>
                      <p className="leading-relaxed text-ink-700">{detail.notes}</p>
                    </div>
                  )}

                  {detail.reviewNotes && (
                    <div>
                      <h4 className="eyebrow mb-2 text-ink-500">Notas internas</h4>
                      <p className="leading-relaxed text-ink-700">{detail.reviewNotes}</p>
                      {detail.reviewedAtUtc && (
                        <p className="mt-1 text-ink-500">{formatDateTime(detail.reviewedAtUtc)}</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-1 border-t border-ink-800/8 pt-3">
                    <div className="flex justify-between text-ink-500">
                      <span>Prendas</span>
                      <span className="tabular-nums">{detail.totalGarments}</span>
                    </div>
                    <div className="flex justify-between text-sm text-ink-900">
                      <span>Pide en total</span>
                      <span className="tabular-nums">{formatPrice(detail.totalAskingPrice)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* --------------------------------------------------- revisión */}
              <div className="space-y-3 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-4">
                <h4 className="eyebrow text-ink-500">Revisión</h4>

                {statusMutation.isError && (
                  <InlineAlert>
                    {getErrorMessage(statusMutation.error, 'No se pudo actualizar la solicitud.')}
                  </InlineAlert>
                )}

                {deleteMutation.isError && (
                  <InlineAlert>
                    {getErrorMessage(deleteMutation.error, 'No se pudo eliminar la solicitud.')}
                  </InlineAlert>
                )}

                {transitions.length > 0 ? (
                  <>
                    <Textarea
                      label="Notas internas"
                      value={reviewNotes}
                      onChange={(event) => setReviewNotes(event.target.value)}
                      placeholder="Motivo del rechazo, precio que le contraofrecemos, cuándo trae las prendas…"
                      hint="Sólo se ven aquí. Quien vende nunca las lee."
                    />

                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={nextStatus}
                        onChange={(event) =>
                          setNextStatus(event.target.value as SellSubmissionStatus | '')
                        }
                        aria-label={`Cambiar estado de la solicitud ${submission.referenceCode}`}
                        className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-100 px-3 text-sm focus:border-blush-400 focus:outline-none"
                      >
                        <option value="">Cambiar a…</option>
                        {transitions.map((status) => (
                          <option key={status} value={status}>
                            {sellStatusLabels[status]}
                          </option>
                        ))}
                      </select>

                      <Button
                        type="button"
                        size="sm"
                        disabled={!nextStatus}
                        isLoading={statusMutation.isPending}
                        onClick={() => statusMutation.mutate()}
                      >
                        Guardar revisión
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-ink-500">
                    Esta solicitud ya está cerrada. Si hace falta retomarla, escríbele a quien
                    la envió y pídele una nueva.
                  </p>
                )}

                <div className="border-t border-ink-800/8 pt-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="size-3.5" aria-hidden />}
                    isLoading={deleteMutation.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `¿Eliminar la solicitud ${submission.referenceCode} y sus fotos? No se puede deshacer.`,
                        )
                      ) {
                        deleteMutation.mutate()
                      }
                    }}
                    className="text-ink-500 hover:text-blush-700"
                  >
                    Eliminar solicitud
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  )
}

export function AdminSellPage() {
  const [status, setStatus] = useState<SellSubmissionStatus | ''>('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'sell', 'list', { status, search }],
    queryFn: () =>
      adminApi.listSellSubmissions({
        status: status || undefined,
        search: search || undefined,
        page: 1,
      }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow mb-2 text-blush-600">Compras</p>
        <h1 className="text-4xl">Saldos ofrecidos</h1>
        <p className="mt-2 text-sm text-ink-500">
          Lotes de ropa que nos ofrecen desde el formulario público.
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSearch(searchInput.trim())
          }}
          className="relative flex-1 sm:max-w-xs"
          role="search"
        >
          <label htmlFor="sell-search" className="sr-only">
            Buscar solicitudes
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <input
            id="sell-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Referencia, nombre, correo o ciudad"
            className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-9 pr-3 text-sm focus:border-blush-400 focus:outline-none"
          />
        </form>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as SellSubmissionStatus | '')}
          aria-label="Filtrar por estado"
          className="h-11 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-3 text-sm focus:border-blush-400 focus:outline-none"
        >
          <option value="">Todos los estados</option>
          {Object.entries(sellStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <EmptyState
          title="Sin solicitudes todavía"
          description="Cuando alguien nos ofrezca su saldo desde la web, el lote aparecerá aquí con sus fotos y su precio."
        />
      ) : (
        <ul className="divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50">
          {data?.items.map((submission) => (
            <SubmissionRow key={submission.id} submission={submission} />
          ))}
        </ul>
      )}
    </div>
  )
}
