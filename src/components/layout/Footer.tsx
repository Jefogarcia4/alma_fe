import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { socialChannels, whatsapp } from '@/lib/social'

const columns = [
  {
    title: 'Tienda',
    links: [
      { to: '/catalogo', label: 'Todo el catálogo' },
      { to: '/catalogo?condition=New', label: 'Prendas nuevas' },
      { to: '/catalogo?condition=Used', label: 'Segunda mano' },
      { to: '/catalogo?sort=PriceAscending', label: 'Precio más bajo' },
    ],
  },
  {
    title: 'Ayuda',
    links: [
      { to: '/pedido', label: 'Seguir mi pedido' },
      { to: '/vende', label: 'Vender mi saldo' },
      { to: '/nosotras', label: 'Sobre Alma' },
      { to: '/catalogo', label: 'Guía de tallas' },
    ],
  },
]

export function Footer() {
  return (
    // Sin margen superior: cada página trae su propio espaciado inferior y así el pie
    // encaja limpio detrás de las secciones a sangre completa.
    <footer className="bg-ink-900 text-cream-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="space-y-5">
            <LogoMark inverted className="h-16" />
            <p className="max-w-xs text-sm leading-relaxed text-cream-400">
              Prendas nuevas y de segunda mano elegidas una a una. Cada una ya tuvo una vida;
              aquí empieza la siguiente.
            </p>
            <div className="flex gap-2">
              {[
                ...socialChannels,
                { href: whatsapp.href, label: whatsapp.label, Icon: whatsapp.Icon },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noreferrer"
                  className="flex size-10 items-center justify-center rounded-full border border-cream-400/25 text-cream-300 transition-colors hover:border-blush-300 hover:text-blush-300"
                >
                  <Icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>

            <a
              href={whatsapp.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-cream-300 transition-colors hover:text-blush-300"
            >
              <whatsapp.Icon className="size-4 shrink-0" aria-hidden />
              WhatsApp {whatsapp.display}
            </a>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="eyebrow mb-5 text-cream-100">{column.title}</h4>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-cream-400 transition-colors hover:text-blush-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="eyebrow mb-5 text-cream-100">Nuevas historias</h4>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-2"
              aria-label="Suscripción al boletín"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Tu correo
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="tu@correo.com"
                className="h-11 min-w-0 flex-1 rounded-[var(--radius-card)] border border-cream-400/25 bg-transparent px-3 text-sm text-cream-100 placeholder:text-cream-400/60 focus:border-blush-300 focus:outline-none"
              />
              <button
                type="submit"
                className="eyebrow h-11 shrink-0 rounded-[var(--radius-card)] bg-blush-300 px-4 text-ink-900 transition-colors hover:bg-blush-200"
              >
                Unirme
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream-400/15 pt-8 sm:flex-row">
          <p className="eyebrow text-cream-400">Mujer · Hombre · Niños</p>
          <p className="text-xs text-cream-400">
            © {new Date().getFullYear()} Alma · Ropa con Historia
          </p>
          <Link to="/admin" className="eyebrow text-cream-400 transition-colors hover:text-blush-300">
            Administración
          </Link>
        </div>
      </div>
    </footer>
  )
}
