import clsx from 'clsx'
import {
  Banknote,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Package,
  ReceiptText,
  Shirt,
  Store,
  Users,
} from 'lucide-react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { useAuthStore } from '@/stores/authStore'

const links = [
  { to: '/admin', label: 'Resumen', Icon: LayoutDashboard, end: true },
  { to: '/admin/prendas', label: 'Prendas', Icon: Shirt, end: false },
  { to: '/admin/pedidos', label: 'Pedidos', Icon: Package, end: false },
  { to: '/admin/ventas', label: 'Saldos', Icon: HandCoins, end: false },
  { to: '/admin/local', label: 'Ventas en local', Icon: Banknote, end: false },
  { to: '/admin/facturacion', label: 'Facturación', Icon: ReceiptText, end: false },
  { to: '/admin/clientes', label: 'Clientes', Icon: Users, end: false },
]

export function AdminLayout() {
  const session = useAuthStore((s) => s.session)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  // Guard de ruta: sin sesión no se pinta nada del panel.
  if (!session) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <div className="flex min-h-dvh bg-cream-100">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-800/10 bg-cream-50 lg:flex">
        <div className="border-b border-ink-800/10 px-6 py-6">
          <Link to="/admin">
            <Logo size="sm" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Navegación del panel">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-[var(--radius-card)] px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-ink-900 text-cream-100'
                    : 'text-ink-600 hover:bg-cream-200 hover:text-ink-900',
                )
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-ink-800/10 p-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-[var(--radius-card)] px-3 py-2.5 text-sm text-ink-600 transition-colors hover:bg-cream-200 hover:text-ink-900"
          >
            <Store className="size-4" aria-hidden />
            Ver la tienda
          </Link>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/admin/login', { replace: true })
            }}
            className="flex w-full items-center gap-3 rounded-[var(--radius-card)] px-3 py-2.5 text-sm text-ink-600 transition-colors hover:bg-blush-50 hover:text-blush-700"
          >
            <LogOut className="size-4" aria-hidden />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-ink-800/10 bg-cream-50 px-5 py-4 lg:flex-nowrap lg:px-8">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>

          {/* En el teléfono los iconos van en su propia fila: con todas las secciones no caben junto al logo. */}
          <nav className="order-last flex w-full justify-between gap-1 lg:hidden" aria-label="Navegación del panel">
            {links.map(({ to, Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={label}
                className={({ isActive }) =>
                  clsx(
                    'flex size-10 items-center justify-center rounded-full transition-colors',
                    isActive ? 'bg-ink-900 text-cream-100' : 'text-ink-600 hover:bg-cream-200',
                  )
                }
              >
                <Icon className="size-4" aria-hidden />
              </NavLink>
            ))}
          </nav>

          <p className="ml-auto hidden text-sm text-ink-500 sm:block">
            {session.displayName}
          </p>

          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/admin/login', { replace: true })
            }}
            aria-label="Cerrar sesión"
            className="flex size-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 lg:hidden"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
