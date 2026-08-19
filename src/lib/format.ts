const currency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

const dateTime = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' })

// Para ejes y etiquetas de gráfica, donde no cabe el precio entero: 1,2 M en vez de $ 1.200.000.
const compactCurrency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const formatPrice = (value: number) => currency.format(value)

export const formatCompactPrice = (value: number) => compactCurrency.format(value)

export const formatDateTime = (value: string) => dateTime.format(new Date(value))

export const formatDate = (value: string) => date.format(new Date(value))

/**
 * Pinta un día suelto que llega como «AAAA-MM-DD». Se parte a mano en vez de usar
 * `new Date(value)`: esa forma lo lee como medianoche UTC y en Colombia lo dejaría
 * un día atrás.
 */
export function formatDateOnly(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  return date.format(new Date(year, month - 1, day))
}

/** El día de hoy del navegador en «AAAA-MM-DD», que es lo que espera un <input type="date">. */
export function todayIso(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

/** Porcentaje de descuento redondeado, para la etiqueta de rebaja. */
export function discountPercent(price: number, compareAtPrice: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) {
    return null
  }

  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
}
