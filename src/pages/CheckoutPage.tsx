import {
  useEffect,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import {
  clearCheckoutSession,
  loadCheckoutSession,
  type PendingCheckoutSession,
} from '../lib/checkoutSession'
import { isRazorpayEnabledFor, openRazorpayCheckout } from '../lib/razorpay'
import {
  createEventRegistration,
  createGiftCardOrder,
  createServicePackageOrder,
} from '../lib/db'
import { sendNotificationEmail } from '../lib/email'
import { useCart } from '../context/CartContext'

const INDIAN_STATES = [
  'Rajasthan',
  'Delhi',
  'Maharashtra',
  'Karnataka',
  'Gujarat',
  'Tamil Nadu',
  'Telangana',
  'West Bengal',
  'Uttar Pradesh',
  'Haryana',
  'Punjab',
  'Kerala',
  'Madhya Pradesh',
  'Goa',
  'Other',
]

interface CheckoutPageProps {
  onNavigate: (path: string) => void
}

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { clearCart } = useCart()
  const [session, setSession] = useState<PendingCheckoutSession | null>(() =>
    loadCheckoutSession(),
  )

  // Contact & Delivery Form State (Injiri / Shopify Checkout Flow)
  const [email, setEmail] = useState(session?.prefill.email || '')
  const [emailOffers, setEmailOffers] = useState(false)
  const [country, setCountry] = useState('India')
  const [firstName, setFirstName] = useState(session?.prefill.firstName || '')
  const [lastName, setLastName] = useState(session?.prefill.lastName || '')
  const [company, setCompany] = useState('')
  const [address, setAddress] = useState(session?.prefill.address || '')
  const [apartment, setApartment] = useState('')
  const [city, setCity] = useState('Jaipur')
  const [stateName, setStateName] = useState('Rajasthan')
  const [pinCode, setPinCode] = useState('')
  const [phone, setPhone] = useState(session?.prefill.phone || '')
  const [saveInfo, setSaveInfo] = useState(false)
  const [smsOffers, setSmsOffers] = useState(false)
  const [billingMode, setBillingMode] = useState<'same' | 'different'>('same')
  const [billingAddress, setBillingAddress] = useState('')
  const [billingCity, setBillingCity] = useState('')
  const [billingPin, setBillingPin] = useState('')

  const [isPaying, setIsPaying] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [confirmed, setConfirmed] = useState<{
    orderRef: string
    paymentId: string | null
    amountInr: number
    customerName: string
    email: string
    returnPath: string
  } | null>(null)

  const hasAddress = Boolean(address.trim() && city.trim() && pinCode.trim())

  const persistOrder = async (
    activeSession: PendingCheckoutSession,
    rzpPaymentId?: string,
  ) => {
    const fullName =
      `${firstName} ${lastName}`.trim() ||
      `${activeSession.prefill.firstName} ${activeSession.prefill.lastName}`.trim() ||
      'Guest'
    const deliverySummary = [
      address,
      apartment,
      city,
      stateName,
      pinCode,
      country,
    ]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ')

    if (activeSession.type === 'gift-card') {
      const p = activeSession.payload as {
        from_name: string
        to_name: string
        recipient_email: string
        recipient_whatsapp: string
        message: string
        delivery_date: string
        valid_upto: string
      }
      await createGiftCardOrder({
        reference_code: activeSession.orderRef,
        amount_inr: activeSession.amountInr,
        from_name: p.from_name || fullName,
        to_name: p.to_name,
        recipient_email: p.recipient_email || email,
        recipient_whatsapp: p.recipient_whatsapp || phone,
        message: p.message || '',
        delivery_date: p.delivery_date,
        valid_upto: p.valid_upto,
      }).catch(() => {})
    } else if (activeSession.type === 'event') {
      const p = activeSession.payload as {
        event_slug: string
        session_label: string
        seats: number
      }
      await createEventRegistration({
        event_slug: p.event_slug,
        session_label: p.session_label,
        seats: p.seats,
        guest_name: fullName,
        guest_email: email || activeSession.prefill.email,
        guest_phone: phone || activeSession.prefill.phone,
        amount_inr: activeSession.amountInr,
        payment_reference: rzpPaymentId || '',
      }).catch(() => {})
      try {
        const key = `lv_seats_v2_${p.event_slug}`
        const prevRaw = window.localStorage.getItem(key)
        const prev = prevRaw
          ? (JSON.parse(prevRaw) as Record<string, number>)
          : {}
        prev[p.session_label] = (prev[p.session_label] ?? 0) + p.seats
        window.localStorage.setItem(key, JSON.stringify(prev))
      } catch {
        // ignore
      }
    } else if (activeSession.type === 'service-packages') {
      const p = activeSession.payload as {
        handover_mode: string
        garment_note: string
        items: Array<{
          id: string
          name: string
          quantity: number
          priceLabel: string
        }>
      }
      const noteWithAddr = [
        p.garment_note,
        deliverySummary ? `Checkout Address: ${deliverySummary}` : '',
        billingMode === 'different' && billingAddress.trim()
          ? `Billing: ${billingAddress.trim()}, ${billingCity.trim()} ${billingPin.trim()}`
          : '',
      ]
        .filter(Boolean)
        .join(' | ')

      await createServicePackageOrder({
        order_ref: activeSession.orderRef,
        guest_name: fullName,
        guest_email: email || activeSession.prefill.email,
        guest_whatsapp: phone || activeSession.prefill.phone,
        handover_mode: p.handover_mode,
        garment_note: noteWithAddr,
        items: p.items,
        estimated_total_inr: activeSession.amountInr,
      }).catch(() => {})
      clearCart()
    }

    clearCart()
    clearCheckoutSession()
    setSession(null)
    const customerEmail = email || activeSession.prefill.email
    const gcPayload =
      activeSession.type === 'gift-card'
        ? (activeSession.payload as {
            to_name?: string
            recipient_email?: string
            delivery_date?: string
          })
        : null
    sendNotificationEmail({
      to: customerEmail,
      subject: `Order Confirmed · ${activeSession.orderRef}`,
      customerName: fullName,
      heading: 'Thank you for your order',
      orderRef: activeSession.orderRef,
      summaryLines: [
        `Order: ${activeSession.description}`,
        `Amount Paid: ₹${activeSession.amountInr.toLocaleString('en-IN')}.00`,
        ...(rzpPaymentId ? [`Payment ID: ${rzpPaymentId}`] : []),
        ...(phone ? [`Phone / WhatsApp: ${phone}`] : []),
        ...(deliverySummary ? [`Address: ${deliverySummary}`] : []),
        ...(gcPayload?.to_name
          ? [
              `Gift Recipient: ${gcPayload.to_name}${
                gcPayload.recipient_email ? ` (${gcPayload.recipient_email})` : ''
              }`,
            ]
          : []),
        ...activeSession.items.map(
          (i) => `• ${i.title} (${i.subtitle}) × ${i.quantity} — ₹${i.amountInr.toLocaleString('en-IN')}`,
        ),
      ],
    })
    setConfirmed({
      orderRef: activeSession.orderRef,
      paymentId: rzpPaymentId ?? null,
      amountInr: activeSession.amountInr,
      customerName: fullName,
      email: customerEmail,
      returnPath: activeSession.returnPath,
    })
  }

  // Handle Razorpay Hosted Payment Link redirect return (?razorpay_payment_link_status=paid)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const linkStatus = params.get('razorpay_payment_link_status')
    const rzpPayId = params.get('razorpay_payment_id')
    if (linkStatus === 'paid' && rzpPayId && session) {
      persistOrder(session, rzpPayId).then(() => {
        window.history.replaceState({}, '', '/checkout')
      })
    }
  }, [])

  const handlePayNow = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!session || isPaying) return
    setPaymentError('')

    const fullName = `${firstName} ${lastName}`.trim()
    const channel =
      session.type === 'gift-card'
        ? 'gift-cards'
        : session.type === 'event'
          ? 'events'
          : 'service-packages'

    if (isRazorpayEnabledFor(channel) && session.amountInr > 0) {
      setIsPaying(true)
      try {
        // 1. True full-page Razorpay Hosted Payment Link redirect (when Vercel secret is configured)
        try {
          const linkRes = await fetch('/api/razorpay-payment-link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amountInr: session.amountInr,
              referenceId: session.orderRef,
              description: session.description,
              callbackUrl: `${window.location.origin}/checkout`,
              customer: {
                name: fullName,
                email,
                contact: phone,
              },
              notes: {
                order_ref: session.orderRef,
                type: session.type,
              },
            }),
          })
          if (linkRes.ok) {
            const data = (await linkRes.json()) as {
              mode?: string
              shortUrl?: string
            }
            if (data.mode === 'redirect' && data.shortUrl) {
              window.location.href = data.shortUrl
              return
            }
          }
        } catch {
          // Graceful fallback to Razorpay client checkout
        }

        // 2. Fallback: Razorpay Checkout with full prefilled details
        const result = await openRazorpayCheckout({
          amountInr: session.amountInr,
          description: session.description,
          receipt: session.orderRef,
          prefill: {
            name: fullName,
            email,
            contact: phone,
          },
          notes: {
            order_ref: session.orderRef,
            type: session.type,
            city,
            state: stateName,
          },
        })
        await persistOrder(session, result.paymentId)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Payment failed'
        if (msg !== 'PAYMENT_CANCELLED') setPaymentError(msg)
      } finally {
        setIsPaying(false)
      }
      return
    }

    await persistOrder(session)
  }

  const handleBack = (e: ReactMouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault()
    onNavigate(path)
  }

  if (confirmed) {
    return (
      <main className="checkout-page">
        <section className="checkout-confirmed-wrap">
          <div className="giftcard-confirmation" role="status">
            <p className="giftcard-confirmation-title">
              ORDER CONFIRMED · {confirmed.orderRef}
              {confirmed.paymentId ? ` · ${confirmed.paymentId}` : ''}
            </p>
            <p className="giftcard-confirmation-text">
              Thank you, <strong>{confirmed.customerName}</strong>. Your payment
              of{' '}
              <strong>₹{confirmed.amountInr.toLocaleString('en-IN')}.00</strong>{' '}
              has been recorded and saved. Confirmation details will be shared
              with <strong>{confirmed.email}</strong>.
            </p>
            <button
              type="button"
              className="giftcard-add-btn"
              onClick={() => onNavigate(confirmed.returnPath)}
            >
              CONTINUE BROWSING
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="checkout-page">
        <section className="checkout-confirmed-wrap">
          <div className="cart-empty-state">
            <p className="packages-intro-copy">
              No active checkout session found. Please select a Gift Card,
              Event, or Garment Care service first.
            </p>
            <button
              type="button"
              className="package-add-btn"
              onClick={() => onNavigate('/shop')}
            >
              GO TO SHOP
            </button>
          </div>
        </section>
      </main>
    )
  }

  const includedTax = Math.round((session.amountInr - session.amountInr / 1.18) * 100) / 100

  return (
    <main className="checkout-page">
      {/* Standalone Injiri-Style Minimalist Checkout Header */}
      <header className="checkout-topbar">
        <div className="checkout-topbar-inner">
          <a
            href="/"
            className="checkout-brand-link"
            aria-label="Lotus Veda Home"
            onClick={(e) => handleBack(e, '/')}
          >
            <img
              src="/assets/lotus-veda-logo.png"
              alt="Lotus Veda लोटस वेदा"
              className="checkout-brand-logo"
            />
          </a>

          <a
            href="/cart"
            className="checkout-bag-btn"
            aria-label="Return to shopping cart"
            title="Return to cart"
            onClick={(e) => handleBack(e, '/cart')}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </a>
        </div>
      </header>

      <div className="checkout-shell">
        {/* Left Half: Pure White Form Column */}
        <div className="checkout-left-half">
          <form className="checkout-form-col" onSubmit={handlePayNow}>

          {/* 1. Contact */}
          <section className="checkout-section">
            <div className="checkout-section-head">
              <h2 className="checkout-heading">Contact</h2>
            </div>
            <input
              type="email"
              required
              placeholder="Email or mobile phone number"
              className="checkout-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="checkout-checkbox-row">
              <input
                type="checkbox"
                className="checkout-round-check"
                checked={emailOffers}
                onChange={(e) => setEmailOffers(e.target.checked)}
              />
              <span>Email me with news and offers</span>
            </label>
          </section>

          {/* 2. Delivery */}
          <section className="checkout-section">
            <h2 className="checkout-heading">Delivery</h2>

            <div className="checkout-select-box">
              <label className="checkout-inside-label" htmlFor="chk-country">
                Country/Region
              </label>
              <select
                id="chk-country"
                className="checkout-inside-select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="UAE">United Arab Emirates</option>
                <option value="International">Other / International</option>
              </select>
            </div>

            <div className="checkout-row-2">
              <input
                type="text"
                required
                placeholder="First name"
                className="checkout-input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                type="text"
                placeholder="Last name"
                className="checkout-input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <input
              type="text"
              placeholder="Company (optional)"
              className="checkout-input"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />

            <input
              type="text"
              required
              placeholder="Address"
              className="checkout-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <input
              type="text"
              placeholder="Apartment, suite, etc. (optional)"
              className="checkout-input"
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
            />

            <div className="checkout-row-3">
              <input
                type="text"
                required
                placeholder="City"
                className="checkout-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <div className="checkout-select-box">
                <label className="checkout-inside-label" htmlFor="chk-state">
                  State
                </label>
                <select
                  id="chk-state"
                  className="checkout-inside-select"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="PIN code"
                className="checkout-input"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
              />
            </div>

            <input
              type="tel"
              required
              placeholder="Phone"
              className="checkout-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <label className="checkout-checkbox-row">
              <input
                type="checkbox"
                className="checkout-round-check"
                checked={saveInfo}
                onChange={(e) => setSaveInfo(e.target.checked)}
              />
              <span>Save this information for next time</span>
            </label>

            <label className="checkout-checkbox-row">
              <input
                type="checkbox"
                className="checkout-round-check"
                checked={smsOffers}
                onChange={(e) => setSmsOffers(e.target.checked)}
              />
              <span>Text me with news and offers</span>
            </label>
          </section>

          {/* 3. Shipping method */}
          <section className="checkout-section">
            <h2 className="checkout-heading">Shipping method</h2>
            {hasAddress ? (
              <div className="checkout-shipping-active">
                <span>Standard</span>
                <strong>FREE</strong>
              </div>
            ) : (
              <div className="checkout-shipping-placeholder">
                Enter your shipping address to view available shipping methods.
              </div>
            )}
          </section>

          {/* 4. Payment */}
          <section className="checkout-section">
            <h2 className="checkout-heading">Payment</h2>
            <p className="checkout-subtext">
              All transactions are secure and encrypted.
            </p>

            <div className="checkout-razorpay-card">
              <div className="checkout-razorpay-head">
                <span className="checkout-razorpay-title">
                  Razorpay Secure (UPI, Card, Int&apos;l Card, Apple Pay)
                </span>
                <div className="checkout-pay-badges" aria-hidden="true">
                  <span className="checkout-pay-badge checkout-pay-badge--upi">
                    UPI
                  </span>
                  <span className="checkout-pay-badge checkout-pay-badge--visa">
                    VISA
                  </span>
                  <span className="checkout-pay-badge checkout-pay-badge--mc">
                    MC
                  </span>
                  <span className="checkout-pay-badge">+18</span>
                </div>
              </div>
              <div className="checkout-razorpay-body">
                <svg
                  width="46"
                  height="32"
                  viewBox="0 0 46 32"
                  fill="none"
                  aria-hidden="true"
                  className="checkout-redirect-icon"
                >
                  <rect
                    x="1"
                    y="1"
                    width="44"
                    height="30"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="1"
                    y1="8"
                    x2="45"
                    y2="8"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M17 20H29M29 20L25 16M29 20L25 24"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p>
                  You&apos;ll be redirected to Razorpay Secure (UPI, Card,
                  Int&apos;l Card, Apple Pay) to complete your purchase
                </p>
              </div>
            </div>
          </section>

          {/* 5. Billing address */}
          <section className="checkout-section">
            <h2 className="checkout-heading">Billing address</h2>
            <div className="checkout-radio-group">
              <label
                className={`checkout-radio-option${billingMode === 'same' ? ' is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="billing-mode"
                  checked={billingMode === 'same'}
                  onChange={() => setBillingMode('same')}
                />
                <span>Same as shipping address</span>
              </label>

              <label
                className={`checkout-radio-option${billingMode === 'different' ? ' is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="billing-mode"
                  checked={billingMode === 'different'}
                  onChange={() => setBillingMode('different')}
                />
                <span>Use a different billing address</span>
              </label>
            </div>

            {billingMode === 'different' && (
              <div className="checkout-billing-fields">
                <input
                  type="text"
                  required
                  placeholder="Billing address"
                  className="checkout-input"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                />
                <div className="checkout-row-2">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    className="checkout-input"
                    value={billingCity}
                    onChange={(e) => setBillingCity(e.target.value)}
                  />
                  <input
                    type="text"
                    required
                    placeholder="PIN code"
                    className="checkout-input"
                    value={billingPin}
                    onChange={(e) => setBillingPin(e.target.value)}
                  />
                </div>
              </div>
            )}
          </section>

          {paymentError && (
            <p className="register-tax-note" role="alert">
              {paymentError}
            </p>
          )}

          <button
            type="submit"
            className="checkout-pay-btn"
            disabled={isPaying}
          >
            {isPaying ? 'Redirecting to Razorpay...' : 'Pay now'}
          </button>

          <div className="checkout-policy-bar">
            <span>All transactions secured by Razorpay · Lotus Veda Jaipur</span>
          </div>
          </form>
        </div>

        {/* Right Half: Light Grey Sticky Order Summary (Injiri Style) */}
        <aside className="checkout-summary-col" aria-label="Order summary">
          <div className="checkout-summary-inner">
            <div className="checkout-summary-items">
              {session.items.map((item, idx) => {
                const imgSrc = item.image?.replace(
                  '/assets/gift-card-back.png',
                  '/assets/gift-card-back.jpg',
                )
                return (
                <div key={idx} className="checkout-summary-item">
                  <div className="checkout-item-thumb-wrap">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.title}
                        className="checkout-item-thumb"
                      />
                    ) : (
                      <div className="checkout-item-thumb checkout-item-thumb--placeholder">
                        LV
                      </div>
                    )}
                    <span className="checkout-item-qty-badge">
                      {item.quantity}
                    </span>
                  </div>

                  <div className="checkout-item-meta">
                    <p className="checkout-item-title">{item.title}</p>
                    <p className="checkout-item-sub">{item.subtitle}</p>
                  </div>

                  <p className="checkout-item-price">
                    ₹{item.amountInr.toLocaleString('en-IN')}.00
                  </p>
                </div>
                )
              })}
            </div>

            <div className="checkout-summary-totals">
              <div className="checkout-total-row">
                <span>Subtotal</span>
                <span>₹{session.amountInr.toLocaleString('en-IN')}.00</span>
              </div>
              <div className="checkout-total-row">
                <span>Shipping</span>
                <span className="checkout-muted">
                  {hasAddress ? 'Free' : 'Enter shipping address'}
                </span>
              </div>
              <div className="checkout-total-row checkout-total-row--grand">
                <span>Total</span>
                <span>
                  <small className="checkout-currency-tag">INR</small> ₹
                  {session.amountInr.toLocaleString('en-IN')}.00
                </span>
              </div>
              <p className="checkout-tax-caption">
                Including ₹{includedTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} in taxes
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
