/**
 * Total en letras para la factura: «Un millón seiscientos cincuenta mil pesos m/cte».
 *
 * Siempre va seguido de «pesos», así que todas las cifras usan la forma apocopada
 * (un, veintiún, treinta y un): «veintiún mil», «un millón», «cuarenta y un pesos».
 * Los pesos no llevan centavos, así que el valor se redondea.
 */

const UNITS = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']

const TEENS = [
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
]

const TWENTIES = [
  'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro',
  'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
]

const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']

const HUNDREDS = [
  '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos',
  'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos',
]

/** 0 a 99. */
function tens(n: number): string {
  if (n < 10) return UNITS[n]
  if (n < 20) return TEENS[n - 10]
  if (n < 30) return TWENTIES[n - 20]

  const unit = n % 10
  return unit === 0 ? TENS[Math.floor(n / 10)] : `${TENS[Math.floor(n / 10)]} y ${UNITS[unit]}`
}

/** 0 a 999. */
function hundreds(n: number): string {
  if (n === 100) return 'cien'

  const rest = n % 100
  const head = HUNDREDS[Math.floor(n / 100)]

  return [head, tens(rest)].filter(Boolean).join(' ')
}

/** 0 a 999.999. «mil» a secas, nunca «un mil». */
function thousands(n: number): string {
  const high = Math.floor(n / 1000)
  const low = n % 1000

  const highText = high === 0 ? '' : high === 1 ? 'mil' : `${hundreds(high)} mil`

  return [highText, hundreds(low)].filter(Boolean).join(' ')
}

export function amountInWords(value: number): string {
  const n = Math.round(Math.abs(value))

  if (n === 0) return 'Cero pesos m/cte'
  if (n === 1) return 'Un peso m/cte'

  const millions = Math.floor(n / 1_000_000)
  const rest = n % 1_000_000

  const parts: string[] = []

  if (millions > 0) {
    parts.push(millions === 1 ? 'un millón' : `${thousands(millions)} millones`)
  }

  if (rest > 0) {
    parts.push(thousands(rest))
  }

  // «Un millón de pesos», pero «un millón doscientos mil pesos».
  const currency = millions > 0 && rest === 0 ? 'de pesos' : 'pesos'
  const text = `${parts.join(' ')} ${currency} m/cte`

  return text.charAt(0).toUpperCase() + text.slice(1)
}
