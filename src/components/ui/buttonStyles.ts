import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] font-semibold ' +
  'transition-all duration-300 [transition-timing-function:var(--ease-out-soft)] active:scale-[0.98]'

export const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-ink-900 text-cream-50 hover:bg-ink-800 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)]',
  secondary:
    'bg-cream-50 text-ink-800 border border-ink-800/15 hover:border-ink-800/35 hover:bg-cream-200/70',
  ghost: 'bg-transparent text-ink-600 hover:text-ink-900 hover:bg-cream-200/80',
  danger: 'bg-blush-700 text-cream-50 hover:bg-blush-600',
}

export const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[0.8125rem]',
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-[0.9375rem]',
}

/**
 * Estilos de botón para un `Link` de React Router. Vive fuera de Button.tsx para que
 * ese archivo exporte sólo componentes y el fast refresh de Vite siga funcionando.
 */
export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)
}
