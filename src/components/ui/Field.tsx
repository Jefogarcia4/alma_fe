import { cn } from '@/lib/cn'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { useId } from 'react'

const controlStyles =
  'w-full rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-50 px-4 py-3 text-sm ' +
  'text-ink-800 placeholder:text-ink-500/60 transition-colors duration-200 ' +
  'hover:border-ink-800/30 focus:border-blush-500 focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:bg-cream-200/60 disabled:text-ink-500'

function Wrapper({
  label,
  error,
  hint,
  htmlFor,
  children,
}: {
  label?: string
  error?: string
  hint?: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={htmlFor} className="eyebrow text-ink-600">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-blush-700" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-500">{hint}</p>
      )}
    </div>
  )
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <Wrapper label={label} error={error} hint={hint} htmlFor={inputId}>
      <input
        {...props}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(controlStyles, error && 'border-blush-500', className)}
      />
    </Wrapper>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export function Textarea({ label, error, hint, className, id, ...props }: TextareaProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <Wrapper label={label} error={error} hint={hint} htmlFor={inputId}>
      <textarea
        {...props}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(controlStyles, 'min-h-28 resize-y', error && 'border-blush-500', className)}
      />
    </Wrapper>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
}

export function Select({ label, error, hint, className, id, children, ...props }: SelectProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <Wrapper label={label} error={error} hint={hint} htmlFor={inputId}>
      <select
        {...props}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(controlStyles, 'appearance-none pr-10', error && 'border-blush-500', className)}
      >
        {children}
      </select>
    </Wrapper>
  )
}
