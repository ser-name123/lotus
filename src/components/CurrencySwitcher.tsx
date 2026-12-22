import { useEffect, useRef, useState } from 'react'
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from '../context/CurrencyContext'

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`inline-currency-dropdown${open ? ' is-open' : ''}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="inline-currency-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Currency: ${currency}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        {currency}
      </button>

      <ul className="inline-currency-menu" role="listbox">
        {CURRENCY_LIST.map((code) => (
          <li key={code} role="option" aria-selected={currency === code}>
            <button
              type="button"
              className={`header-currency-option${
                currency === code ? ' is-active' : ''
              }`}
              onClick={() => {
                setCurrency(code as CurrencyCode)
                setOpen(false)
              }}
            >
              {code}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
