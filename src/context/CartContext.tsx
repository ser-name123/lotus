import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CartServiceItem {
  id: string
  number: string
  name: string
  subtitle: string
  priceLabel: string
  unitPriceInr: number | null
  image?: string
  quantity: number
}

interface CartContextValue {
  items: CartServiceItem[]
  totalItems: number
  estimatedTotal: number
  hasAssessmentItem: boolean
  hasOnwardsItem: boolean
  addItem: (item: Omit<CartServiceItem, 'quantity'>, quantity?: number) => void
  updateQuantity: (id: string, delta: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
}

const STORAGE_KEY = 'lv_cart_items_v1'

const CartContext = createContext<CartContextValue | null>(null)

function loadInitialCart(): CartServiceItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as CartServiceItem[]
    }
  } catch {
    // ignore
  }
  return []
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartServiceItem[]>(loadInitialCart)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore
    }
  }, [items])

  const addItem = (item: Omit<CartServiceItem, 'quantity'>, quantity = 1) => {
    const qty = Math.max(1, Math.floor(quantity))
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + qty } : i,
        )
      }
      return [...prev, { ...item, quantity: qty }]
    })
  }

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    )
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const clearCart = () => setItems([])

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const estimatedTotal = items.reduce(
    (sum, item) => sum + (item.unitPriceInr ?? 0) * item.quantity,
    0,
  )
  const hasAssessmentItem = items.some((item) => item.unitPriceInr === null)
  const hasOnwardsItem = items.some((item) => item.id === 'restore' || item.id === 'restore-refurbish')

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        estimatedTotal,
        hasAssessmentItem,
        hasOnwardsItem,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
