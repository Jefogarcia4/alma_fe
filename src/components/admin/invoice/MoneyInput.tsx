import clsx from 'clsx'
import type { InputHTMLAttributes } from 'react'
import { useId } from 'react'

const grouping = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/**
 * Campo de pesos con separador de miles mientras se escribe: «1.200.000» se lee de un
 * vistazo, «1200000» obliga a contar ceros, y al por mayor un cero de más es un lote
 * mal cobrado. Guarda solo los dígitos; los pesos no llevan centavos.
 */
export function MoneyInput({
  value,
  onValueChange,
  label,
  className,
  id,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & {
  /** Solo dígitos: «1200000». Vacío mientras no se ha escrito nada. */
  value: string
  onValueChange: (digits: string) => void
  label?: string
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="eyebrow text-ink-600">
          {label}
        </label>
      )}
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-500">$</span>
        <input
          {...props}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value ? grouping.format(Number(value)) : ''}
          onChange={(e) => onValueChange(e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12))}
          className={clsx(
            'w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 py-3 pl-7 pr-4 text-right text-sm tabular-nums',
            'text-ink-800 placeholder:text-ink-500/60 transition-colors duration-200 hover:border-ink-800/30 focus:border-blush-500 focus:outline-none',
            className,
          )}
        />
      </div>
    </div>
  )
}
