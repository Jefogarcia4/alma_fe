import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Leaf, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { catalogApi } from '@/api/endpoints'
import { LogoSeal } from '@/components/brand/Logo'
import { GarmentCard } from '@/components/catalog/GarmentCard'
import { HeroCarousel, type HeroSlide } from '@/components/home/HeroCarousel'
import { SellBanner } from '@/components/home/SellBanner'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { GarmentCardSkeleton } from '@/components/ui/Feedback'

const slides: HeroSlide[] = [
  {
    eyebrow: 'Usada, nueva y lista para',
    title: 'Una',
    highlight: 'nueva historia',
    body: 'Ropa seleccionada una a una: piezas nuevas y de segunda mano que merecen seguir contando algo.',
    ctaLabel: 'Ver el catálogo',
    ctaTo: '/catalogo',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1600&q=80',
    tone: 'ink',
  },
  {
    // Va en segunda posición para que se vea sin esperar toda la vuelta del carrusel.
    // El titular no repite el del banner de más abajo aunque lleven al mismo sitio.
    eyebrow: 'Compramos saldos de ropa',
    title: 'Un lote,',
    highlight: 'un solo precio',
    body: '¿Te quedó ropa sin vender? Dinos cuántas prendas son y cuánto quieres por todo: nos llevamos el paquete completo.',
    ctaLabel: 'Vender mi saldo',
    ctaTo: '/vende',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1600&q=80',
    tone: 'ink',
  },
  {
    eyebrow: 'Segunda mano',
    title: 'Cada prenda ya tuvo',
    highlight: 'una vida',
    body: 'Revisadas, lavadas y fotografiadas tal cual son. Casi todas son piezas únicas: si te gusta, es tuya.',
    ctaLabel: 'Ver segunda mano',
    ctaTo: '/catalogo?condition=Used',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80',
    tone: 'sage',
  },
  {
    eyebrow: 'Mujer · Hombre · Niños',
    title: 'Vestimos a',
    highlight: 'toda la casa',
    body: 'Del abrigo de diario al vestido de una noche. Envío gratis a toda Colombia desde $200.000.',
    ctaLabel: 'Descubrir novedades',
    ctaTo: '/catalogo?condition=New',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80',
    tone: 'blush',
  },
]

const pillars = [
  {
    Icon: Leaf,
    title: 'Segunda vida',
    body: 'Cada prenda usada se revisa, se lava y se fotografía tal cual es. Sin sorpresas.',
  },
  {
    Icon: Sparkles,
    title: 'Piezas únicas',
    body: 'De la mayoría hay una sola unidad. Si la ves y te gusta, probablemente no vuelva.',
  },
  {
    Icon: Truck,
    title: 'Envío a toda Colombia',
    body: 'Gratis en compras desde $200.000. Empaque cuidado, como si fuera un regalo.',
  },
]

export function HomePage() {
  const { data: featured, isLoading } = useQuery({
    queryKey: ['featured'],
    queryFn: () => catalogApi.getFeatured(4),
  })

  const { data: facets } = useQuery({
    queryKey: ['facets'],
    queryFn: catalogApi.getFacets,
  })

  return (
    <>
      <HeroCarousel slides={slides} />

      {/* --------------------------------------------------------- pilares */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-3">
          {pillars.map(({ Icon, title, body }) => (
            <div key={title} className="flex gap-4 rounded-[var(--radius-card)] bg-cream-50 p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-700">
                <Icon className="size-5" aria-hidden />
              </div>
              <div>
                <h3 className="text-lg">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------ destacadas */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2 text-blush-600">Selección de la semana</p>
            <h2 className="text-4xl">Recién llegadas</h2>
          </div>
          <Link
            to="/catalogo"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-700 hover:text-blush-600"
          >
            Ver todo
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => <GarmentCardSkeleton key={i} />)
            : featured?.map((garment, index) => (
                <GarmentCard key={garment.id} garment={garment} priority={index < 2} />
              ))}
        </div>
      </section>

      {/* Va justo después de las destacadas: quien ha llegado a mirar prendas usadas
          es también quien tiene ropa parada en casa. */}
      <SellBanner />

      {/* ------------------------------------------------------ categorías */}
      {facets && facets.categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
          <h2 className="mb-7 text-4xl">Por categoría</h2>

          <div className="flex flex-wrap gap-2.5">
            {facets.categories.map((category) => (
              <Link
                key={category.id}
                to={`/catalogo?category=${category.slug}`}
                className="group inline-flex items-center gap-2.5 rounded-[var(--radius-pill)] border border-ink-800/12 bg-cream-50 py-3 pl-5 pr-4 transition-all duration-300 hover:border-blush-400 hover:bg-blush-50 hover:shadow-[var(--shadow-soft)]"
              >
                <span className="text-sm font-medium text-ink-800">{category.name}</span>
                <span className="rounded-full bg-cream-200 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-600 transition-colors group-hover:bg-blush-200 group-hover:text-blush-700">
                  {category.garmentCount}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------- marca + números */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-10">
        <div className="grid items-center gap-10 rounded-[1.5rem] bg-cream-50 px-7 py-12 lg:grid-cols-[1fr_auto] lg:px-14">
          <div>
            <p className="eyebrow mb-3 text-blush-600">Sobre nosotras</p>
            <h2 className="max-w-lg text-3xl sm:text-4xl">
              Una prenda no se acaba cuando deja de gustarnos
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-600">
              Se acaba cuando nadie más quiere ponérsela. Por eso en Alma conviven prendas
              nuevas y de segunda mano sin jerarquías: las dos merecen la misma foto y la
              misma descripción honesta.
            </p>

            {facets && (
              <dl className="mt-9 flex flex-wrap gap-x-12 gap-y-5">
                <div>
                  <dt className="eyebrow text-ink-500">Categorías</dt>
                  <dd className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-ink-900">
                    {facets.categories.length}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-ink-500">Prendas activas</dt>
                  <dd className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-ink-900">
                    {facets.categories.reduce((sum, c) => sum + c.garmentCount, 0)}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-ink-500">Desde</dt>
                  <dd className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-ink-900">
                    ${Math.round(facets.minPrice / 1000)}k
                  </dd>
                </div>
              </dl>
            )}

            <Link to="/nosotras" className={buttonStyles('secondary', 'md', 'mt-9')}>
              Conócenos
            </Link>
          </div>

          <LogoSeal className="mx-auto w-full max-w-xs lg:w-80" />
        </div>
      </section>
    </>
  )
}
