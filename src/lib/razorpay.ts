export interface RazorpayConfig {
  keyId: string
  mode: 'test' | 'live'
  businessName: string
  enableEvents: boolean
  enableGiftCards: boolean
  enableServicePackages: boolean
}

const STORAGE_KEY = 'lv_razorpay_config_v1'

const DEFAULT_CONFIG: RazorpayConfig = {
  keyId: (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined)?.trim() || '',
  mode: 'test',
  businessName: 'Lotus Veda Jaipur',
  enableEvents: true,
  enableGiftCards: true,
  enableServicePackages: true,
}

export function getRazorpayConfig(): RazorpayConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CONFIG
    const parsed = JSON.parse(raw) as Partial<RazorpayConfig>
    const keyId =
      (parsed.keyId ?? DEFAULT_CONFIG.keyId).trim()
    return {
      keyId,
      mode: keyId.startsWith('rzp_live_')
        ? 'live'
        : parsed.mode === 'live'
          ? 'live'
          : 'test',
      businessName: parsed.businessName?.trim() || DEFAULT_CONFIG.businessName,
      enableEvents: parsed.enableEvents ?? true,
      enableGiftCards: parsed.enableGiftCards ?? true,
      enableServicePackages: parsed.enableServicePackages ?? true,
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

export function saveRazorpayConfig(config: RazorpayConfig): RazorpayConfig {
  const cleanedKey = config.keyId.trim()
  const normalized: RazorpayConfig = {
    ...config,
    keyId: cleanedKey,
    mode: cleanedKey.startsWith('rzp_live_') ? 'live' : config.mode,
    businessName: config.businessName.trim() || 'Lotus Veda Jaipur',
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
  } catch {
    // Ignore storage errors
  }
  return normalized
}

export function isRazorpayEnabledFor(
  channel: 'events' | 'gift-cards' | 'service-packages',
): boolean {
  const cfg = getRazorpayConfig()
  if (!cfg.keyId) return false
  if (channel === 'events') return cfg.enableEvents
  if (channel === 'gift-cards') return cfg.enableGiftCards
  return cfg.enableServicePackages
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, cb: (resp: unknown) => void) => void
    }
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)))
      existing.addEventListener('error', () => resolve(false))
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export interface RazorpayCheckoutParams {
  amountInr: number
  description: string
  receipt: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
}

export interface RazorpayCheckoutResult {
  paymentId: string
  orderId?: string
  signature?: string
}

export async function openRazorpayCheckout(
  params: RazorpayCheckoutParams,
): Promise<RazorpayCheckoutResult> {
  const cfg = getRazorpayConfig()
  if (!cfg.keyId) {
    throw new Error('Razorpay Key ID is not configured.')
  }

  const loaded = await loadRazorpayScript()
  if (!loaded || !window.Razorpay) {
    throw new Error('Unable to load Razorpay Checkout. Please check your internet connection.')
  }

  // Try creating a verified server-side order if Vercel secret is configured
  let serverOrderId: string | undefined
  try {
    const res = await fetch('/api/razorpay-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amountInr: params.amountInr,
        receipt: params.receipt,
        notes: params.notes ?? {},
      }),
    })
    if (res.ok) {
      const data = (await res.json()) as { orderId?: string }
      if (data.orderId) serverOrderId = data.orderId
    }
  } catch {
    // Graceful fallback to Key-ID-only client checkout
  }

  return new Promise((resolve, reject) => {
    const RazorpayCtor = window.Razorpay!
    const instance = new RazorpayCtor({
      key: cfg.keyId,
      amount: Math.round(params.amountInr * 100),
      currency: 'INR',
      name: cfg.businessName,
      description: params.description,
      ...(serverOrderId ? { order_id: serverOrderId } : {}),
      prefill: {
        name: params.prefill?.name || '',
        email: params.prefill?.email || '',
        contact: params.prefill?.contact || '',
      },
      notes: params.notes ?? {},
      theme: {
        color: '#000000',
      },
      handler: (response: {
        razorpay_payment_id: string
        razorpay_order_id?: string
        razorpay_signature?: string
      }) => {
        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
        })
      },
      modal: {
        ondismiss: () => {
          reject(new Error('PAYMENT_CANCELLED'))
        },
      },
    })

    instance.on('payment.failed', (resp: unknown) => {
      const desc = (
        resp as { error?: { description?: string } } | undefined
      )?.error?.description
      reject(new Error(desc || 'Payment failed. Please try again.'))
    })

    instance.open()
  })
}
