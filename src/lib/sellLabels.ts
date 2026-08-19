import type { SellLotAudience, SellLotCondition, SellSubmissionStatus } from '@/api/types'

/**
 * Etiquetas en castellano de la venta de saldos. Viven fuera de Badge.tsx para que ese
 * archivo siga exportando sólo componentes y el fast refresh de Vite no se rompa;
 * además los selectores del formulario y del panel las reutilizan tal cual.
 */
export const sellConditionLabels: Record<SellLotCondition, string> = {
  LikeNew: 'Como nuevas',
  Good: 'Buen estado',
  Fair: 'Con detalles',
  Mixed: 'Estados variados',
}

export const sellAudienceLabels: Record<SellLotAudience, string> = {
  Women: 'Dama',
  Men: 'Caballero',
  Kids: 'Niños',
  Mixed: 'Mixto',
}

export const sellStatusLabels: Record<SellSubmissionStatus, string> = {
  Pending: 'Recibida',
  InReview: 'En revisión',
  Accepted: 'Aceptada',
  Rejected: 'No aceptada',
  Closed: 'Cerrada',
}
