import clsx from 'clsx'
import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/admin/local', label: 'Ventas', end: true },
  { to: '/admin/local/inventario', label: 'Inventario', end: false },
]

/**
 * Las dos caras del local: lo que se vende y lo que queda. Van juntas en el menú porque
 * son el mismo cuaderno — se registra una venta y el inventario baja.
 */
export function LocalTabs() {
  return (
    <nav className="flex gap-1 rounded-[var(--radius-pill)] bg-cream-200/70 p-1" aria-label="Secciones del local">
      {tabs.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            clsx(
              'rounded-[var(--radius-pill)] px-4 py-1.5 text-sm font-semibold transition-colors',
              isActive ? 'bg-ink-900 text-cream-50' : 'text-ink-600 hover:text-ink-900',
            )
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
