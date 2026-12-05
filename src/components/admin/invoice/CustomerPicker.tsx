import { useQuery } from '@tanstack/react-query'
import { Loader2, Search, UserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { adminApi } from '@/api/endpoints'
import type { Customer } from '@/api/types'

/** Espera a que se deje de teclear antes de buscar, para no lanzar una petición por letra. */
function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

/**
 * Buscador de clientes guardados por nombre, cédula, teléfono o correo. Combobox accesible: las
 * flechas recorren los resultados y Enter elige, para facturar sin soltar el teclado.
 */
export function CustomerPicker({ onSelect }: { onSelect: (customer: Customer) => void }) {
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const search = useDebounced(term.trim())
  const listId = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)

  const { data, isFetching } = useQuery({
    queryKey: ['admin', 'customers', 'picker', search],
    queryFn: () => adminApi.listCustomers({ search, pageSize: 8 }),
    enabled: open,
    placeholderData: (previous) => previous,
  })

  const results = data?.items ?? []

  // Cierra la lista al hacer clic fuera.
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const choose = (customer: Customer) => {
    onSelect(customer)
    setTerm('')
    setOpen(false)
  }

  return (
    <div ref={wrapperRef} className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Buscar cliente guardado
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-500" aria-hidden />
      <input
        id={`${listId}-input`}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${listId}-${results[active].id}` : undefined}
        value={term}
        onChange={(e) => {
          setTerm(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setActive((i) => Math.min(i + 1, results.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((i) => Math.max(i - 1, 0))
          } else if (e.key === 'Enter' && open && results[active]) {
            e.preventDefault()
            choose(results[active])
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
        placeholder="Buscar cliente: nombre, cédula, teléfono o correo"
        autoComplete="off"
        className="h-12 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 pl-10 pr-10 text-sm text-ink-800 placeholder:text-ink-500/70 transition-colors hover:border-ink-800/30 focus:border-blush-500 focus:outline-none"
      />
      {isFetching && (
        <Loader2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-ink-500" aria-hidden />
      )}

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-80 overflow-y-auto rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-1 shadow-[var(--shadow-lift)]"
        >
          {results.length === 0 ? (
            <li className="px-3 py-4 text-center text-sm text-ink-500">
              {isFetching ? 'Buscando…' : search ? 'Ningún cliente coincide. Escribe sus datos abajo.' : 'Todavía no hay clientes guardados.'}
            </li>
          ) : (
            results.map((customer, index) => (
              <li
                key={customer.id}
                id={`${listId}-${customer.id}`}
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(e) => {
                  // mousedown y no click: el blur del input cerraría la lista antes del click.
                  e.preventDefault()
                  choose(customer)
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${
                  index === active ? 'bg-cream-200' : ''
                }`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-700">
                  <UserRound className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink-900">{customer.name}</span>
                  <span className="block truncate text-xs text-ink-500">
                    {[customer.documentNumber && `C.C. ${customer.documentNumber}`, customer.phone, customer.email]
                      .filter(Boolean)
                      .join(' · ') || 'Sin cédula ni teléfono'}
                  </span>
                </span>
                {customer.invoiceCount > 0 && (
                  <span className="shrink-0 text-xs text-ink-500">
                    {customer.invoiceCount} {customer.invoiceCount === 1 ? 'factura' : 'facturas'}
                  </span>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
