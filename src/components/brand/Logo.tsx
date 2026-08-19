import clsx from 'clsx'
import logo400 from '@/assets/alma-logo-400.webp'
import logo800 from '@/assets/alma-logo-800.webp'
import wordmark310 from '@/assets/alma-wordmark-310.webp'
import wordmark620 from '@/assets/alma-wordmark-620.webp'
import wordmarkLight310 from '@/assets/alma-wordmark-light-310.webp'
import wordmarkLight620 from '@/assets/alma-wordmark-light-620.webp'

const ALT = 'Alma · Ropa con historia. Usada, nueva y lista para una nueva historia.'

/**
 * Rótulo «Alma / ROPA CON HISTORIA» extraído del propio logotipo.
 *
 * El sello circular completo no sirve en la cabecera: el aro exterior y la franja
 * inferior se comen la mitad del diámetro, así que a 80px el nombre no se lee. Este
 * recorte conserva la caligrafía original y es legible desde 44px.
 *
 * El fondo acuarela se eliminó calculando el alfa por luminancia, así que la tinta
 * queda recortada y se puede poner sobre cualquier color. Hay dos variantes porque el
 * color de tinta va horneado en el archivo: `inverted` usa la versión crema.
 */
export function LogoMark({
  inverted = false,
  className,
}: {
  inverted?: boolean
  className?: string
}) {
  const [small, large] = inverted
    ? [wordmarkLight310, wordmarkLight620]
    : [wordmark310, wordmark620]

  return (
    <img
      src={small}
      srcSet={`${small} 310w, ${large} 620w`}
      sizes="180px"
      alt={ALT}
      width={620}
      height={470}
      loading="eager"
      fetchPriority="high"
      decoding="async"
      className={clsx('w-auto object-contain', className)}
    />
  )
}

/**
 * Sello grande para el hero y la página de marca. Mismo archivo que <LogoMark />,
 * pero pidiendo la resolución alta porque aquí se muestra a ~380px.
 */
export function LogoSeal({ className }: { className?: string }) {
  return (
    <img
      src={logo400}
      srcSet={`${logo400} 400w, ${logo800} 800w`}
      sizes="(min-width: 1024px) 380px, 300px"
      alt={ALT}
      loading="lazy"
      decoding="async"
      className={clsx('aspect-square object-contain', className)}
    />
  )
}

/**
 * Marca denominativa en texto. Se conserva para el pie y el panel de administración,
 * donde el logotipo circular compite con el resto del contenido o va sobre fondo oscuro.
 */
export function Logo({
  size = 'md',
  inverted = false,
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  inverted?: boolean
  className?: string
}) {
  const nameSize = { sm: 'text-2xl', md: 'text-3xl', lg: 'text-5xl' }[size]
  const tagSize = { sm: 'text-[0.5rem]', md: 'text-[0.5625rem]', lg: 'text-[0.6875rem]' }[size]

  return (
    <span className={clsx('inline-flex flex-col items-center leading-none', className)}>
      <span
        className={clsx(
          'font-[family-name:var(--font-display)] font-semibold [font-variation-settings:"SOFT"_60,"WONK"_1]',
          nameSize,
          inverted ? 'text-cream-100' : 'text-ink-900',
        )}
      >
        Alma
      </span>
      <span
        className={clsx('eyebrow mt-1.5', tagSize, inverted ? 'text-cream-300' : 'text-ink-500')}
      >
        Ropa con historia
      </span>
    </span>
  )
}
