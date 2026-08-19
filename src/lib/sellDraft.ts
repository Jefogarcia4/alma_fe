import type { SellDraftPhoto, SellLotAudience, SellLotCondition } from '@/api/types'

/** Tope de fotos por lote. El mismo que valida el API. */
export const MAX_PHOTOS_PER_LOT = 6

/** Lotes por solicitud. El API rechaza más. */
export const MAX_LOTS_PER_SUBMISSION = 10

/**
 * Un lote mientras se está escribiendo el formulario. La cantidad y el precio se guardan
 * como texto para que los campos puedan quedarse vacíos sin convertirse en un 0 fantasma.
 */
export interface DraftLot {
  /** Clave local estable: sobrevive a que se borre un lote de en medio de la lista. */
  key: string
  title: string
  description: string
  quantity: string
  audience: SellLotAudience
  sizeRange: string
  condition: SellLotCondition
  askingPrice: string
  photos: SellDraftPhoto[]
}

export type DraftLotErrors = Partial<
  Record<'title' | 'quantity' | 'askingPrice' | 'photos', string>
>

export function createDraftLot(key: string): DraftLot {
  return {
    key,
    title: '',
    description: '',
    quantity: '',
    audience: 'Women',
    sizeRange: '',
    condition: 'Good',
    askingPrice: '',
    photos: [],
  }
}

/** A cuánto sale cada prenda con lo que se pide por el lote. Es el número que decide la compra. */
export function pricePerGarment(askingPrice: number, quantity: number): number | null {
  if (!(askingPrice > 0) || !(quantity > 0)) {
    return null
  }

  return Math.round(askingPrice / quantity)
}
