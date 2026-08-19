import { ArrowRight, Boxes, HandCoins, Sparkles, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'

const steps = [
  {
    Icon: Boxes,
    title: 'Arma el lote',
    body: 'Agrupa lo que tienes: cuántas prendas son, para quién y en qué estado.',
  },
  {
    Icon: Tag,
    title: 'Ponle un precio',
    body: 'Un solo valor por el paquete completo. Sin regatear prenda por prenda.',
  },
  {
    Icon: HandCoins,
    title: 'Te respondemos',
    body: 'Revisamos las fotos y te escribimos al correo o al WhatsApp que nos dejes.',
  },
]

/** Frases de la cinta. Se pintan dos veces para que el bucle no tenga costura. */
const ribbon = [
  'Compramos saldos de ropa',
  'Un precio por todo el lote',
  'Dale otra vida',
  'Menos bodega, más historia',
]

const collage = [
  {
    src: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80',
    alt: 'Lote de ropa doblada listo para vender',
    className: 'z-20 w-[58%] -rotate-6 self-start',
  },
  {
    src: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=600&q=80',
    alt: 'Perchero con prendas de un saldo',
    className: 'z-10 w-[52%] translate-y-10 rotate-3',
  },
]

/**
 * Llamada a vender saldos. Va a sangre completa y con el fondo más oscuro de la paleta:
 * es el único bloque de la portada que pide algo al visitante en lugar de ofrecerle
 * producto, así que tiene que romper visualmente con el resto.
 */
export function SellBanner() {
  return (
    <section className="relative overflow-hidden bg-ink-900 text-cream-100">
      {/* Rayado del mismo tejido que los estados vacíos, muy diluido sobre el oscuro. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:repeating-linear-gradient(45deg,transparent,transparent_9px,var(--color-cream-100)_9px,var(--color-cream-100)_10px)]"
      />

      {/* Halos de color: rompen el negro plano sin restar contraste al texto. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-52 -top-40 size-[30rem] rounded-full bg-blush-500/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-56 -right-32 size-[34rem] rounded-full bg-sage-500/20 blur-3xl"
      />

      {/* --------------------------------------------------------- la cinta */}
      <div
        aria-hidden
        className="relative w-[110%] -translate-x-[5%] -rotate-[1.5deg] border-y border-ink-900/10 bg-blush-300 py-2.5"
      >
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {ribbon.map((phrase) => (
                <span
                  key={phrase}
                  className="eyebrow flex items-center gap-6 whitespace-nowrap px-6 text-ink-900"
                >
                  {phrase}
                  <Sparkles className="size-3" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-10 lg:py-20">
        <div>
          <h2 className="text-4xl text-cream-50 sm:text-5xl lg:text-[3.4rem]">
            ¿Te quedó saldo?
            <br />
            Véndelo <span className="italic text-blush-200">completo</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-cream-300">
            Ese paquete de ropa que llevas meses guardando no tiene por qué salir prenda a
            prenda. Dinos cuántas son, en qué estado están y cuánto quieres por todo:
            nosotras nos llevamos el lote y le buscamos dueño.
          </p>

          <dl className="mt-9 grid gap-6 sm:grid-cols-3">
            {steps.map(({ Icon, title, body }) => (
              <div key={title}>
                <dt className="flex items-center gap-2.5 text-cream-50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream-50/10 text-blush-200">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="font-semibold">{title}</span>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-cream-400">{body}</dd>
              </div>
            ))}
          </dl>

          <Link
            to="/vende"
            className={buttonStyles(
              'primary',
              'lg',
              'group mt-10 bg-blush-300 text-ink-900 hover:bg-blush-200',
            )}
          >
            Vender mi saldo
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </div>

        {/* ------------------------------------------------------- collage */}
        <div aria-hidden className="hidden lg:block">
          <div className="relative flex items-center justify-center">
            {collage.map((photo) => (
              <img
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className={`aspect-[3/4] rounded-[1.25rem] object-cover shadow-[var(--shadow-lift)] ring-1 ring-cream-100/15 ${photo.className}`}
              />
            ))}

            {/* Etiqueta de precio colgando del collage, como la de una prenda real. */}
            <div className="absolute -bottom-2 left-2 z-30 -rotate-3 rounded-[var(--radius-card)] bg-cream-50 px-4 py-3 shadow-[var(--shadow-lift)]">
              <p className="eyebrow text-ink-500">Un precio</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink-900">
                Por todo el lote
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
