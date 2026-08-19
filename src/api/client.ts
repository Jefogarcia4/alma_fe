import axios, { AxiosError } from 'axios'

export const TOKEN_STORAGE_KEY = 'alma.admin.token'

export const api = axios.create({
  // La URL real viaja en VITE_API_URL (.env.development en local, .env.production al
  // compilar). Esto es solo la red de seguridad si alguien arranca sin archivo .env.
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5080',
  headers: { 'Content-Type': 'application/json' },
})

// Adjunta el JWT del panel si hay sesión iniciada.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Token caducado o revocado: se limpia la sesión y el guard redirige al login.
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)

      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login'
      }
    }

    return Promise.reject(error)
  },
)

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

/**
 * Extrae un mensaje legible del ProblemDetails que devuelve el API.
 * Los errores de validación se aplanan a una sola cadena por campo.
 */
export function getErrorMessage(error: unknown, fallback = 'Algo salió mal. Inténtalo de nuevo.'): string {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const problem = error.response?.data as ProblemDetails | undefined

  if (problem?.errors) {
    const messages = Object.values(problem.errors).flat()

    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return problem?.detail ?? problem?.title ?? error.message ?? fallback
}
