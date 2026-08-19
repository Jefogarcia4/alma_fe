import clsx from 'clsx'
import { AlertCircle, PackageOpen } from 'lucide-react'
import type { ReactNode } from 'react'

/** Esqueleto de carga con el pulso muy suave que pide la estética de la marca. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-[var(--radius-card)] bg-cream-300/60', className)} />
}

export function GarmentCardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="aspect-[3/4] w-full" />
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-24" />
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="surface-hatch flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-ink-800/10 px-8 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-cream-100 text-ink-500">
        {icon ?? <PackageOpen className="size-6" aria-hidden />}
      </div>
      <div className="max-w-sm space-y-1.5">
        <h3 className="text-xl">{title}</h3>
        {description && <p className="text-sm text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-blush-300 bg-blush-50 px-8 py-14 text-center">
      <AlertCircle className="size-6 text-blush-700" aria-hidden />
      <p className="max-w-md text-sm text-ink-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="eyebrow text-blush-700 underline underline-offset-4 hover:text-blush-600"
        >
          Reintentar
        </button>
      )}
    </div>
  )
}

/** Aviso inline para formularios. `role="alert"` para que lo anuncie el lector de pantalla. */
export function InlineAlert({ tone = 'error', children }: { tone?: 'error' | 'success'; children: ReactNode }) {
  return (
    <div
      role="alert"
      className={clsx(
        'rounded-[var(--radius-card)] border px-4 py-3 text-sm',
        tone === 'error'
          ? 'border-blush-300 bg-blush-50 text-blush-700'
          : 'border-sage-300 bg-sage-100 text-sage-700',
      )}
    >
      {children}
    </div>
  )
}
