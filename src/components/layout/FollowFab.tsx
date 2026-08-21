import clsx from 'clsx'
import { ExternalLink, Heart, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { socialChannels } from '@/lib/social'

const PANEL_ID = 'panel-redes'

/**
 * Botón flotante «Síguenos» con la lista de redes.
 *
 * Va en z-40, por debajo del carrito y del filtro del catálogo (z-50), para que un
 * panel abierto nunca quede flotando por encima de ellos.
 */
export function FollowFab() {
  const [isOpen, setIsOpen] = useState(false)
  const [isNearFooter, setIsNearFooter] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()

  // Cambiar de página con la lista abierta dejaría el panel flotando sobre otro contenido.
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    const footer = document.querySelector('footer')

    if (!footer) {
      return
    }

    const observer = new IntersectionObserver(([entry]) => setIsNearFooter(entry.isIntersecting))
    observer.observe(footer)

    return () => observer.disconnect()
  }, [pathname])

  // Con el pie a la vista el panel abierto quedaría flotando sobre él.
  useEffect(() => {
    if (isNearFooter) {
      setIsOpen(false)
    }
  }, [isNearFooter])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        // Al cerrar con teclado el foco vuelve al botón; si no, se pierde en el <body>.
        buttonRef.current?.focus()
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  // En el checkout el botón taparía «Confirmar pedido» en móvil, que es justo lo
  // último que conviene estorbar.
  if (pathname === '/checkout') {
    return null
  }

  return (
    <div
      ref={containerRef}
      className={clsx(
        'fixed bottom-5 right-4 z-40 transition-all duration-300 print:hidden',
        '[transition-timing-function:var(--ease-out-soft)] sm:bottom-7 sm:right-6',
        isNearFooter && 'pointer-events-none translate-y-3 opacity-0',
      )}
    >
      {/* El botón va antes que el panel en el DOM para que al tabular se entre en la
          lista, no al revés: la posición la resuelve el absolute, no el orden. */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        className={clsx(
          'flex items-center gap-2.5 rounded-[var(--radius-pill)] py-3 pl-4 pr-5',
          'text-sm font-semibold text-cream-50 shadow-[var(--shadow-lift)]',
          'transition-colors duration-300 [transition-timing-function:var(--ease-out-soft)]',
          isOpen ? 'bg-blush-600' : 'bg-blush-500 hover:bg-blush-600',
        )}
      >
        <Heart className="size-4" aria-hidden />
        Síguenos
      </button>

      {isOpen && (
        <div
          id={PANEL_ID}
          className="animate-pop-up absolute bottom-full right-0 mb-3 w-70 overflow-hidden rounded-[1rem] border border-ink-800/10 bg-cream-50 shadow-[var(--shadow-lift)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-ink-800/8 py-3 pl-4 pr-2">
            <span className="eyebrow text-ink-500">Síguenos en</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                buttonRef.current?.focus()
              }}
              aria-label="Cerrar la lista de redes"
              className="flex size-8 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <ul className="p-2">
            {socialChannels.map(({ id, label, handle, href, Icon }, index) => (
              <li key={id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  // Entran escalonadas: da sensación de lista que se despliega, no de bloque.
                  style={{ animationDelay: `${70 + index * 70}ms` }}
                  className="animate-pop-up group flex items-center gap-3 rounded-[var(--radius-card)] px-3 py-3 transition-colors hover:bg-cream-200"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600 transition-colors group-hover:bg-blush-100">
                    <Icon className="size-5" aria-hidden />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-900">{label}</span>
                    <span className="block truncate text-xs text-ink-500">{handle}</span>
                  </span>

                  <ExternalLink
                    className="size-3.5 shrink-0 text-ink-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
