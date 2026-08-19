import { create } from 'zustand'
import { TOKEN_STORAGE_KEY } from '@/api/client'
import { authApi } from '@/api/endpoints'
import type { AuthResponse } from '@/api/types'

const SESSION_STORAGE_KEY = 'alma.admin.session'

interface StoredSession {
  email: string
  displayName: string
  role: string
  expiresAtUtc: string
}

interface AuthState {
  session: StoredSession | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

/** Lee la sesión de localStorage descartándola si el token ya caducó. */
function readStoredSession(): StoredSession | null {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY)
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)

  if (!raw || !token) {
    return null
  }

  try {
    const session = JSON.parse(raw) as StoredSession

    if (new Date(session.expiresAtUtc) <= new Date()) {
      localStorage.removeItem(SESSION_STORAGE_KEY)
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      return null
    }

    return session
  } catch {
    return null
  }
}

function persistSession(auth: AuthResponse) {
  localStorage.setItem(TOKEN_STORAGE_KEY, auth.accessToken)
  localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      email: auth.email,
      displayName: auth.displayName,
      role: auth.role,
      expiresAtUtc: auth.expiresAtUtc,
    }),
  )
}

export const useAuthStore = create<AuthState>((set) => ({
  session: readStoredSession(),
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true })

    try {
      const auth = await authApi.login(email, password)
      persistSession(auth)
      set({
        session: {
          email: auth.email,
          displayName: auth.displayName,
          role: auth.role,
          expiresAtUtc: auth.expiresAtUtc,
        },
      })
    } finally {
      set({ isLoading: false })
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(SESSION_STORAGE_KEY)
    set({ session: null })
  },
}))
