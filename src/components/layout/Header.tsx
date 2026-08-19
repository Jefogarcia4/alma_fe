import clsx from 'clsx'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { selectCartCount, useCartStore } from '@/stores/cartStore'

const navigation = [
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/catalogo?condition=Used', label: 'Segunda mano' },
  { to: '/catalogo?condition=New', label: 'Nuevas' },
  { to: '/vende', label: 'Vende tu saldo' },
  { to: '/nosotras', label: 'Nosotras' },
]

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const cartCount = useCartStore(selectCartCount)
  const openCart = useCartStore((s) => s.open)
  const navigate = useNavigate()
  const location = useLocation()

  // NavLink ignora la query, así que "Catálogo", "Segunda mano" y "Nuevas" (todas /catalogo)
  // se marcarían activas a la vez. Aquí se compara también el parámetro condition.
  const currentCondition = new URLSearchParams(location.search).get('condition')

  function isNavActive(to: string) {
    const [path, query] = to.split('?')

    if (location.pathname !== path) {
      return false
    }

    const targetCondition = query ? new URLSearchParams(query).get('condition') : null

    return targetCondition === currentCondition
  }

  // La cabecera pierde transparencia al bajar, para que el logo no compita con el hero.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function submitSearch(event: React.FormEvent) {
    event.preventDefault()
    const term = searchTerm.trim()
    navigate(term ? `/catalogo?search=${encodeURIComponent(term)}` : '/catalogo')
    setIsMenuOpen(false)
  }

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 transition-all duration-500 [transition-timing-function:var(--ease-out-soft)]',
        isScrolled
          ? 'border-b border-ink-800/10 bg-cream-100/90 backdrop-blur-md'
          : 'border-b border-transparent bg-cream-100',
      )}
    >
      {/* Cinta rosa del logo, reutilizada como barra de anuncio. */}
      <div className="bg-blush-300 px-4 py-2 text-center">
        <p className="eyebrow text-ink-800">
          Usada, nueva y lista para una nueva historia · Envío gratis desde $200.000
        </p>
      </div>

      <div className="mx-auto flex h-22 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <Link
          to="/"
          aria-label="Alma, ir al inicio"
          className="shrink-0 transition-opacity duration-300 hover:opacity-75"
        >
          <LogoMark className="h-13 lg:h-15" />
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Navegación principal">
          {navigation.map((item) => {
            const isActive = isNavActive(item.to)

            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={clsx(
                  'eyebrow relative py-1 text-ink-600 transition-colors hover:text-ink-900',
                  'after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-blush-500',
                  'after:transition-all after:duration-300 hover:after:w-full',
                  isActive ? 'text-ink-900 after:w-full' : 'after:w-0',
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <form onSubmit={submitSearch} className="hidden md:block" role="search">
            <label htmlFor="site-search" className="sr-only">
              Buscar prendas
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
                aria-hidden
              />
              <input
                id="site-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar"
                className="h-10 w-40 rounded-full border border-ink-800/15 bg-transparent pl-9 pr-4 text-sm transition-all duration-300 placeholder:text-ink-500/70 focus:w-56 focus:border-blush-400 focus:outline-none"
              />
            </div>
          </form>

          <button
            type="button"
            onClick={openCart}
            className="relative flex size-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-200 hover:text-ink-900"
            aria-label={`Abrir la bolsa (${cartCount} ${cartCount === 1 ? 'prenda' : 'prendas'})`}
          >
            <ShoppingBag className="size-5" aria-hidden />
            {cartCount > 0 && (
              <span className="absolute right-1 top-1 flex min-w-4.5 items-center justify-center rounded-full bg-blush-500 px-1 text-[0.625rem] font-medium leading-4 text-cream-50">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex size-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-200 lg:hidden"
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-ink-800/10 bg-cream-100 px-4 pb-6 pt-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4" role="search">
            <label htmlFor="mobile-search" className="sr-only">
              Buscar prendas
            </label>
            <input
              id="mobile-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar prendas"
              className="h-11 w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-4 text-sm focus:border-blush-400 focus:outline-none"
            />
          </form>

          <nav className="flex flex-col" aria-label="Navegación móvil">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setIsMenuOpen(false)}
                className="eyebrow border-b border-ink-800/8 py-4 text-ink-700"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
