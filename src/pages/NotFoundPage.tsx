import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-32 text-center">
      <span className="font-[family-name:var(--font-display)] text-7xl text-blush-300">404</span>
      <h1 className="mt-4 text-3xl">Esta página no tiene historia</h1>
      <p className="mt-3 text-sm text-ink-500">
        El enlace que seguiste no existe o la prenda ya no está en el catálogo.
      </p>
      <Link to="/catalogo" className={buttonStyles('primary', 'lg', 'mt-8')}>
        Ver el catálogo
      </Link>
    </div>
  )
}
