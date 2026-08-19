import { Link } from 'react-router-dom'
import { LogoSeal } from '@/components/brand/Logo'
import { buttonStyles } from '@/components/ui/buttonStyles'

const steps = [
  {
    number: '01',
    title: 'Seleccionamos',
    body: 'Cada prenda entra al catálogo sólo si nos la pondríamos nosotras. Nuevas o de segunda mano, el filtro es el mismo.',
  },
  {
    number: '02',
    title: 'Revisamos y contamos la verdad',
    body: 'Lo que tiene un hilo suelto lo decimos. Las fotos son de la prenda real, sin retoques que escondan el uso.',
  },
  {
    number: '03',
    title: 'La enviamos como un regalo',
    body: 'Empaque cuidado y envío a toda Colombia. Gratis desde $200.000.',
  },
]

export function AboutPage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="eyebrow mb-5 text-blush-600">Sobre nosotras</p>
          <h1 className="text-5xl leading-tight sm:text-6xl">
            La ropa también
            <br />
            tiene <em className="text-blush-500">memoria</em>
          </h1>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-ink-600">
            <p>
              Alma nació de una idea sencilla: la mayoría de la ropa que dejamos de usar todavía
              está buena. No está rota, no está vieja — simplemente dejó de ser nuestra.
            </p>
            <p>
              Aquí conviven prendas nuevas y de segunda mano sin jerarquías. Unas estrenan
              historia, otras la continúan. Las dos merecen la misma foto, la misma descripción
              honesta y el mismo cuidado al empacarlas.
            </p>
            <p>
              Vestimos a mujeres, hombres y niños. Lo único que pedimos es que la prenda que salga
              de aquí se use de verdad.
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <LogoSeal className="w-full max-w-sm" />
        </div>
      </section>

      <section className="border-y border-ink-800/8 bg-cream-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="mb-12 text-center text-4xl">Cómo trabajamos</h2>

          <div className="grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number}>
                <span className="font-[family-name:var(--font-display)] text-5xl text-blush-300">
                  {step.number}
                </span>
                <h3 className="mt-3 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h2 className="text-4xl">¿Vemos qué hay hoy?</h2>
        <p className="mx-auto mt-4 max-w-md text-ink-500">
          El catálogo cambia cada semana. Casi todo es pieza única.
        </p>
        <Link to="/catalogo" className={buttonStyles('primary', 'lg', 'mt-9')}>
          Ver el catálogo
        </Link>
      </section>
    </>
  )
}
