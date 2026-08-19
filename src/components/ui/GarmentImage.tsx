import clsx from 'clsx'
import { useEffect, useState } from 'react'

/**
 * Imagen de prenda con degradación elegante: si el archivo no carga (URL caída,
 * blob borrado) se muestra el rayado de la marca en lugar del icono de imagen rota.
 */
export function GarmentImage({
  src,
  alt,
  className,
  loading = 'lazy',
  fetchPriority,
}: {
  src: string | null | undefined
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}) {
  const [hasFailed, setHasFailed] = useState(false)

  // Al cambiar de prenda hay que volver a intentarlo con la nueva URL.
  useEffect(() => setHasFailed(false), [src])

  if (!src || hasFailed) {
    return <div className={clsx('surface-hatch bg-cream-200', className)} aria-hidden />
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onError={() => setHasFailed(true)}
      className={className}
    />
  )
}
