import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/**
 * Tarjeta de número del panel. La usan el resumen general y el de ventas en local, así
 * que vive aquí y no dentro de una página.
 */
export function StatCard({
  label,
  value,
  icon,
  accent,
  hint,
  to,
}: {
  label: string
  value: string
  icon: ReactNode
  accent?: boolean
  /** Línea pequeña bajo el número: la comparación o la unidad. */
  hint?: string
  /** Si se pasa, la tarjeta lleva a la sección que detalla ese número. */
  to?: string
}) {
  const card = (
    <div
      className={
        accent
          ? 'h-full rounded-[var(--radius-card)] border border-blush-300 bg-blush-50 p-5'
          : 'h-full rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5'
      }
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="eyebrow text-ink-500">{label}</span>
        <span className={accent ? 'text-blush-600' : 'text-ink-500'}>{icon}</span>
      </div>
      <p className="font-[family-name:var(--font-display)] text-3xl text-ink-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  )

  if (!to) {
    return card
  }

  return (
    <Link
      to={to}
      className="block transition-transform duration-300 [transition-timing-function:var(--ease-out-soft)] hover:-translate-y-0.5"
    >
      {card}
    </Link>
  )
}
