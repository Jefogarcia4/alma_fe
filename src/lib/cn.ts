import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Une clases condicionales y resuelve los conflictos de Tailwind quedándose con la
 * última. Sin esto, pasar `bg-cream-50` a un componente cuyo estilo base ya trae
 * `bg-ink-900` deja las dos en el HTML y gana la que el CSS ponga después.
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
