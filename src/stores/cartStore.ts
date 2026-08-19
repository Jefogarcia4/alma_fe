import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GarmentSummary } from '@/api/types'

/**
 * Línea del carrito. Guarda una copia de nombre/precio/foto para poder pintar
 * el carrito sin pedir de nuevo cada prenda al API; el precio definitivo lo
 * recalcula el servidor al confirmar el pedido.
 */
export interface CartLine {
  garmentId: string
  slug: string
  name: string
  price: number
  sizeName: string
  photoUrl: string | null
  maxQuantity: number
  quantity: number
}

interface CartState {
  lines: CartLine[]
  isOpen: boolean
  add: (garment: GarmentSummary, quantity?: number) => void
  remove: (garmentId: string) => void
  setQuantity: (garmentId: string, quantity: number) => void
  clear: () => void
  open: () => void
  close: () => void
  toggle: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,

      add: (garment, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.garmentId === garment.id)

          if (existing) {
            // No dejar pasar del stock disponible aunque se pulse varias veces.
            const next = Math.min(existing.quantity + quantity, garment.stockQuantity)

            return {
              isOpen: true,
              lines: state.lines.map((l) =>
                l.garmentId === garment.id ? { ...l, quantity: next } : l,
              ),
            }
          }

          return {
            isOpen: true,
            lines: [
              ...state.lines,
              {
                garmentId: garment.id,
                slug: garment.slug,
                name: garment.name,
                price: garment.price,
                sizeName: garment.sizeName,
                photoUrl: garment.primaryPhotoUrl,
                maxQuantity: garment.stockQuantity,
                quantity: Math.min(quantity, garment.stockQuantity),
              },
            ],
          }
        }),

      remove: (garmentId) =>
        set((state) => ({ lines: state.lines.filter((l) => l.garmentId !== garmentId) })),

      setQuantity: (garmentId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.garmentId !== garmentId)
              : state.lines.map((l) =>
                  l.garmentId === garmentId
                    ? { ...l, quantity: Math.min(quantity, l.maxQuantity) }
                    : l,
                ),
        })),

      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    {
      name: 'alma.cart',

      // El panel abierto no debe sobrevivir a un refresco de la página.
      partialize: (state) => ({ lines: state.lines }) as CartState,
    },
  ),
)

export const selectCartCount = (state: CartState) =>
  state.lines.reduce((sum, line) => sum + line.quantity, 0)

export const selectCartSubtotal = (state: CartState) =>
  state.lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
