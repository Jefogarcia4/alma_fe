import clsx from 'clsx'
import type { ReactNode } from 'react'
import type {
  GarmentCondition,
  GarmentStatus,
  OrderStatus,
  SellLotAudience,
  SellLotCondition,
  SellSubmissionStatus,
} from '@/api/types'
import { sellAudienceLabels, sellConditionLabels, sellStatusLabels } from '@/lib/sellLabels'

type Tone = 'sage' | 'blush' | 'ink' | 'brass' | 'neutral'

const tones: Record<Tone, string> = {
  sage: 'bg-sage-100 text-sage-700',
  blush: 'bg-blush-100 text-blush-700',
  ink: 'bg-ink-900 text-cream-100',
  brass: 'bg-brass-300/35 text-brass-700',
  neutral: 'bg-cream-200 text-ink-600',
}

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={clsx(
        'eyebrow inline-flex items-center rounded-full px-2.5 py-1 leading-none',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Verde para usada (segunda vida), rosa para nueva. Coherente en toda la tienda. */
export function ConditionBadge({ condition }: { condition: GarmentCondition }) {
  return condition === 'Used' ? (
    <Badge tone="sage">Segunda mano</Badge>
  ) : (
    <Badge tone="blush">Nueva</Badge>
  )
}

const statusLabels: Record<GarmentStatus, { label: string; tone: Tone }> = {
  Draft: { label: 'Borrador', tone: 'neutral' },
  Available: { label: 'Disponible', tone: 'sage' },
  Reserved: { label: 'Apartada', tone: 'brass' },
  Sold: { label: 'Vendida', tone: 'ink' },
  Archived: { label: 'Archivada', tone: 'neutral' },
}

export function StatusBadge({ status }: { status: GarmentStatus }) {
  const { label, tone } = statusLabels[status]
  return <Badge tone={tone}>{label}</Badge>
}

const orderStatusLabels: Record<OrderStatus, { label: string; tone: Tone }> = {
  Pending: { label: 'Pendiente', tone: 'brass' },
  Confirmed: { label: 'Confirmado', tone: 'blush' },
  Shipped: { label: 'Enviado', tone: 'sage' },
  Delivered: { label: 'Entregado', tone: 'ink' },
  Cancelled: { label: 'Cancelado', tone: 'neutral' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone } = orderStatusLabels[status]
  return <Badge tone={tone}>{label}</Badge>
}

const sellStatusTones: Record<SellSubmissionStatus, Tone> = {
  Pending: 'brass',
  InReview: 'blush',
  Accepted: 'sage',
  Rejected: 'neutral',
  Closed: 'ink',
}

export function SellStatusBadge({ status }: { status: SellSubmissionStatus }) {
  return <Badge tone={sellStatusTones[status]}>{sellStatusLabels[status]}</Badge>
}

/** Lo que declara quien vende sobre el estado del lote. Aún no lo hemos visto. */
export function SellConditionBadge({ condition }: { condition: SellLotCondition }) {
  return (
    <Badge tone={condition === 'LikeNew' || condition === 'Good' ? 'sage' : 'neutral'}>
      {sellConditionLabels[condition]}
    </Badge>
  )
}

export function SellAudienceBadge({ audience }: { audience: SellLotAudience }) {
  return <Badge tone="blush">{sellAudienceLabels[audience]}</Badge>
}
