export type CheckoutOrderType = 'gift-card' | 'event' | 'service-packages'

export interface CheckoutLineItem {
  title: string
  subtitle: string
  quantity: number
  amountInr: number
  image?: string
}

export interface PendingCheckoutSession {
  type: CheckoutOrderType
  orderRef: string
  amountInr: number
  description: string
  returnPath: string
  items: CheckoutLineItem[]
  prefill: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address?: string
  }
  payload: Record<string, unknown>
}

const CHECKOUT_SESSION_KEY = 'lv_pending_checkout_v1'

export function splitFullName(fullName: string): {
  firstName: string
  lastName: string
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { firstName: '', lastName: '' }
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  }
}

export function saveCheckoutSession(session: PendingCheckoutSession): void {
  try {
    window.sessionStorage.setItem(CHECKOUT_SESSION_KEY, JSON.stringify(session))
    window.localStorage.setItem(CHECKOUT_SESSION_KEY, JSON.stringify(session))
  } catch {
    // ignore storage errors
  }
}

export function loadCheckoutSession(): PendingCheckoutSession | null {
  try {
    const raw =
      window.sessionStorage.getItem(CHECKOUT_SESSION_KEY) ||
      window.localStorage.getItem(CHECKOUT_SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PendingCheckoutSession
  } catch {
    return null
  }
}

export function clearCheckoutSession(): void {
  try {
    window.sessionStorage.removeItem(CHECKOUT_SESSION_KEY)
    window.localStorage.removeItem(CHECKOUT_SESSION_KEY)
  } catch {
    // ignore
  }
}
