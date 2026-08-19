import clsx from 'clsx'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'

export interface HeroSlide {
  eyebrow: string
  title: string
  highlight?: string
  body: string
  ctaLabel: string
  ctaTo: string
  image: string
  /** Tinte del degradado que garantiza la legibilidad del texto sobre la foto. */
  tone: 'blush' | 'sage' | 'ink'
}

const AUTOPLAY_MS = 6000

/**
 * Degradado lateral que sostiene el texto blanco. Las fotos del catálogo son claras,
 * así que el tinte llega casi opaco a la izquierda: sin él el titular no pasa AA.
 */
const tones: Record<HeroSlide['tone'], string> = {
  blush: 'from-blush-700/92 via-blush-700/60 to-transparent',
  sage: 'from-sage-700/92 via-sage-700/60 to-transparent',
  ink: 'from-ink-900/92 via-ink-900/60 to-transparent',
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const goTo = useCallback(
    (next: number) => setIndex(((next % slides.length) + slides.length) % slides.length),
    [slides.length],
  )

  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const previous = useCallback(() => goTo(index - 1), [goTo, index])

  // Avance automático. Se detiene al pasar el ratón, al enfocar con teclado y si el
  // sistema pide movimiento reducido.
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (isPaused || prefersReduced || slides.length <= 1) {
      return
    }

    const timer = window.setTimeout(next, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, isPaused, next, slides.length])

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      previous()
    }
  }

  if (slides.length === 0) {
    return null
  }

  const active = slides[index]

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Novedades de Alma"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const delta = e.changedTouches[0].clientX - touchStartX.current
        if (Math.abs(delta) > 50) (delta < 0 ? next : previous)()
        touchStartX.current = null
      }}
      className="relative"
    >
      {/* A sangre completa: sin márgenes ni esquinas redondeadas, ocupa todo el ancho. */}
      <div className="relative h-[540px] overflow-hidden bg-ink-800 sm:h-[600px] lg:h-[660px]">
        {/* Sólo funden las imágenes. El texto se monta aparte para que durante el
            cruce no se solapen dos titulares. */}
        {slides.map((slide, i) => (
          <div
            key={slide.image}
            aria-hidden
            className={clsx(
              'absolute inset-0 transition-opacity duration-700 [transition-timing-function:var(--ease-out-soft)]',
              i === index ? 'opacity-100' : 'opacity-0',
            )}
          >
            <img
              src={slide.image}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              className={clsx(
                'size-full object-cover transition-transform duration-[8000ms] ease-out',
                i === index ? 'scale-105' : 'scale-100',
              )}
            />
            <div className={clsx('absolute inset-0 bg-gradient-to-r', tones[slide.tone])} />
          </div>
        ))}

        {/* El texto se alinea con el resto del contenido de la página aunque la imagen
            vaya a sangre, para que no quede pegado al borde en pantallas anchas. */}
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
            <article
              // La key fuerza el remontaje para que la animación de entrada se repita.
              key={index}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${slides.length}`}
              className="animate-slide-in max-w-xl"
            >
              <p className="eyebrow mb-4 text-cream-200">{active.eyebrow}</p>

              <h2 className="text-4xl text-cream-50 sm:text-5xl lg:text-6xl">
                {active.title}
                {active.highlight && (
                  <>
                    {' '}
                    <span className="italic text-blush-200">{active.highlight}</span>
                  </>
                )}
              </h2>

              <p className="mt-5 max-w-md text-base leading-relaxed text-cream-200">
                {active.body}
              </p>

              <Link
                to={active.ctaTo}
                className={buttonStyles(
                  'primary',
                  'lg',
                  'group mt-8 bg-cream-50 text-ink-900 hover:bg-cream-100',
                )}
              >
                {active.ctaLabel}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </article>
          </div>
        </div>

        <button
          type="button"
          onClick={previous}
          aria-label="Diapositiva anterior"
          className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/90 text-ink-800 backdrop-blur transition-colors hover:bg-cream-50 sm:flex"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Diapositiva siguiente"
          className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/90 text-ink-800 backdrop-blur transition-colors hover:bg-cream-50 sm:flex"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>

        {/* Mismo contenedor centrado que el texto para que los puntos queden alineados. */}
        <div className="absolute inset-x-0 bottom-7">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-5 sm:px-6 lg:px-10">
            <div className="flex gap-2" role="tablist" aria-label="Elegir diapositiva">
              {slides.map((slide, i) => (
                <button
                  key={slide.title}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Ir a la diapositiva ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={clsx(
                    'h-1.5 rounded-full transition-all duration-500',
                    i === index ? 'w-9 bg-cream-50' : 'w-4 bg-cream-50/45 hover:bg-cream-50/75',
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Reanudar el carrusel' : 'Pausar el carrusel'}
              className="flex size-7 items-center justify-center rounded-full text-cream-50/70 transition-colors hover:bg-cream-50/15 hover:text-cream-50"
            >
              {isPaused ? (
                <Play className="size-3" aria-hidden />
              ) : (
                <Pause className="size-3" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
