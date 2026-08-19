import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { useAuthStore } from '@/stores/authStore'

export function AdminLoginPage() {
  const { session, login, isLoading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  if (session) {
    return <Navigate to="/admin" replace />
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    try {
      await login(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'No pudimos iniciar sesión.'))
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream-100 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-9 flex flex-col items-center gap-3 text-center">
          <Logo size="lg" />
          <p className="eyebrow text-ink-500">Panel de administración</p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-5 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-7"
        >
          {error && <InlineAlert>{error}</InlineAlert>}

          <Input
            label="Correo"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            autoFocus
          />

          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
            Entrar
          </Button>
        </form>
      </div>
    </div>
  )
}
