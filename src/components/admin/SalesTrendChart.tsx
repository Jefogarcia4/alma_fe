import type { CounterSaleDailyPoint } from '@/api/types'
import { formatCompactPrice, formatDateOnly, formatPrice } from '@/lib/format'

/** Techo redondeado del eje, para que las guías caigan en números limpios. */
function niceCeil(value: number): number {
  if (value <= 0) return 0

  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = magnitude / 2

  return Math.ceil(value / step) * step
}

/** Día del mes, que es la única parte de la fecha que cabe bajo una barra. */
function dayLabel(isoDate: string): string {
  return String(Number(isoDate.slice(8, 10)))
}

/**
 * Ingresos día a día de las últimas dos semanas. Una sola serie, así que no lleva
 * leyenda: el título dice qué se está pintando. El valor sólo se etiqueta sobre el
 * día más alto — el resto lo cuentan el eje, el globo al pasar por encima y la tabla
 * de abajo, que está ahí para quien no distinga la gráfica.
 */
export function SalesTrendChart({ series }: { series: CounterSaleDailyPoint[] }) {
  const max = Math.max(...series.map((point) => point.revenue), 0)
  const ceiling = niceCeil(max)
  const total = series.reduce((sum, point) => sum + point.revenue, 0)
  const garments = series.reduce((sum, point) => sum + point.garments, 0)
  const peakDate = max > 0 ? series.find((point) => point.revenue === max)?.date : undefined

  const range =
    series.length > 0
      ? `${formatDateOnly(series[0].date)} — ${formatDateOnly(series[series.length - 1].date)}`
      : ''

  return (
    <section className="rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5">
      <header className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-2xl">Ingresos por día</h2>
        <p className="text-sm tabular-nums text-ink-600">
          {formatPrice(total)} · {garments} prendas
        </p>
      </header>
      <p className="mb-6 text-xs text-ink-500">Últimos 14 días · {range}</p>

      {max === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-ink-800/15 px-5 py-12 text-center text-sm text-ink-500">
          No hay ventas registradas en los últimos catorce días.
        </p>
      ) : (
        <div className="flex gap-2">
          {/* Eje de valores: tres marcas bastan para leer las alturas. */}
          <div className="relative h-44 w-12 shrink-0 text-right text-[0.625rem] tabular-nums text-ink-500 sm:w-16">
            <span className="absolute right-0 top-0 -translate-y-1/2">
              {formatCompactPrice(ceiling)}
            </span>
            <span className="absolute right-0 top-1/2 -translate-y-1/2">
              {formatCompactPrice(ceiling / 2)}
            </span>
            <span className="absolute bottom-0 right-0 translate-y-1/2">0</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="relative h-44">
              <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-cream-300" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-cream-300" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-ink-800/15" />

              <div className="flex h-full items-end gap-[2px]">
                {series.map((point, index) => {
                  const height = ceiling > 0 ? (point.revenue / ceiling) * 100 : 0
                  const bar = point.revenue > 0 ? `max(${height}%, 3px)` : '0px'

                  // En los extremos el globo se ancla al borde de su columna; centrado
                  // se saldría de la tarjeta.
                  const anchor =
                    index <= 1
                      ? 'left-0'
                      : index >= series.length - 2
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2'

                  // Sobre una barra alta no cabe por encima sin morder el subtítulo, así
                  // que ahí el globo se voltea y cae justo debajo de la punta.
                  const balloonPosition =
                    height > 60
                      ? { top: `calc(100% - ${bar} + 0.5rem)` }
                      : { bottom: `calc(${bar} + 0.5rem)` }

                  return (
                    <button
                      key={point.date}
                      type="button"
                      // El objetivo del puntero es la columna entera, no la barra:
                      // un día flojo mide tres píxeles y sería imposible de acertar.
                      className="group relative flex h-full flex-1 cursor-default flex-col justify-end rounded-t-[4px] focus:outline-none focus-visible:bg-cream-200/70"
                      aria-label={`${formatDateOnly(point.date)}: ${formatPrice(point.revenue)} en ${point.garments} prendas`}
                    >
                      {point.date === peakDate && (
                        <span className="mb-1.5 block text-center text-[0.625rem] tabular-nums leading-none text-ink-600">
                          {formatCompactPrice(point.revenue)}
                        </span>
                      )}

                      <span
                        className="mx-auto block w-full max-w-6 rounded-t-[4px] bg-blush-600 transition-colors group-hover:bg-blush-500"
                        style={{ height: bar }}
                      />

                      {/* El globo se ancla a la punta de la barra, no al alto de la
                          columna: así nunca se cuela sobre el título de la tarjeta. */}
                      <span
                        className={`pointer-events-none absolute z-10 hidden whitespace-nowrap rounded-[var(--radius-card)] bg-ink-900 px-2.5 py-1.5 text-left text-[0.6875rem] leading-tight text-cream-50 shadow-[var(--shadow-lift)] group-hover:block group-focus-visible:block ${anchor}`}
                        style={balloonPosition}
                      >
                        <span className="block font-semibold tabular-nums">
                          {formatPrice(point.revenue)}
                        </span>
                        <span className="block text-cream-300">
                          {formatDateOnly(point.date)} · {point.garments} prendas
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-2 flex gap-[2px]">
              {series.map((point) => (
                <span
                  key={point.date}
                  className="flex-1 text-center text-[0.625rem] tabular-nums text-ink-500"
                >
                  {dayLabel(point.date)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <details className="mt-5 border-t border-ink-800/8 pt-3">
        <summary className="cursor-pointer text-xs text-ink-500 transition-colors hover:text-blush-600">
          Ver los datos en tabla
        </summary>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-ink-500">
                <th scope="col" className="py-1.5 pr-3 font-medium">
                  Día
                </th>
                <th scope="col" className="py-1.5 pr-3 text-right font-medium">
                  Ingresos
                </th>
                <th scope="col" className="py-1.5 text-right font-medium">
                  Prendas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800/8">
              {series.map((point) => (
                <tr key={point.date}>
                  <td className="py-1.5 pr-3 text-ink-700">{formatDateOnly(point.date)}</td>
                  <td className="py-1.5 pr-3 text-right tabular-nums text-ink-700">
                    {formatPrice(point.revenue)}
                  </td>
                  <td className="py-1.5 text-right tabular-nums text-ink-700">{point.garments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
