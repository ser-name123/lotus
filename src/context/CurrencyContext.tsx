import { createContext, useContext, useState, type ReactNode } from 'react'

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP'

interface CurrencyConfig {
  code: CurrencyCode
  symbol: string
  rateFromInr: number
  locale: string
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', rateFromInr: 1, locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', rateFromInr: 1 / 84, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', rateFromInr: 1 / 91, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', rateFromInr: 1 / 106, locale: 'en-GB' },
}

export const CURRENCY_LIST: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP']

interface CurrencyContextValue {
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
  formatPrice: (amountInr: number, withDecimals?: boolean) => string
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null)

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>('INR')

  const formatPrice = (amountInr: number, withDecimals = false) => {
    const cfg = CURRENCIES[currency]
    const converted = amountInr * cfg.rateFromInr
    const rounded = withDecimals
      ? Number(converted.toFixed(2))
      : Math.round(converted)

    const formatted = rounded.toLocaleString(cfg.locale, {
      minimumFractionDigits: withDecimals ? 2 : 0,
      maximumFractionDigits: withDecimals ? 2 : 0,
    })

    return `${cfg.symbol} ${formatted} ${cfg.code}`
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext)
  if (!ctx) {
    throw new Error('useCurrency must be used within CurrencyProvider')
  }
  return ctx
}
