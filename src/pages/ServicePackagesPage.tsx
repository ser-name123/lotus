import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

interface ServicePackage {
  id: string
  number: string
  name: string
  subtitle: string
  priceLabel: string
  unitPriceInr: number | null
  description: string
  bullets: string[]
  closingLines: string[]
}

const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'refresh',
    number: '01.',
    name: 'REFRESH',
    subtitle: 'Professional Wash & Press',
    priceLabel: '₹450',
    unitPriceInr: 450,
    description:
      'Give your garment a little refresh. We offer professional washing and steam pressing to bring it back looking and feeling its best.',
    bullets: [
      'Drop off your garment at our store.',
      'Turnaround time: 1 week.',
    ],
    closingLines: [],
  },
  {
    id: 'repair',
    number: '02.',
    name: 'REPAIR',
    subtitle: 'Mending & Fixes',
    priceLabel: 'Price on assessment',
    unitPriceInr: null,
    description:
      "A little wear and tear shouldn't mean the end of a good garment. From loose buttons and damaged buttonholes to tears and other everyday fixes, we'll help you mend and make it last.",
    bullets: [
      'Share an image of the damage with us.',
      'Drop off your garment at our store or arrange a pick-up.',
      'We use visible mending wherever possible, making the repair a thoughtful design detail.',
    ],
    closingLines: ['Pricing will depend on the nature of the repair.'],
  },
  {
    id: 'restore',
    number: '03.',
    name: 'RESTORE / REFURBISH',
    subtitle: 'A New Lease of Life',
    priceLabel: '₹3,000 onwards',
    unitPriceInr: 3000,
    description:
      'Sometimes, a garment deserves more than a repair. We reimagine and restore your existing piece through thoughtful interventions such as embroidery, block printing, button changes and other design details.',
    bullets: [],
    closingLines: [
      'Each restoration is designed by our team, with the final design decided by us based on the garment.',
      'Give an old favourite a new identity, and keep its story going.',
    ],
  },
]

interface CartItem {
  pkg: ServicePackage
  quantity: number
}

export function ServicePackagesPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [cart, setCart] = useState<CartItem[]>([])
  const [checkoutStep, setCheckoutStep] = useState<
    'cart' | 'details' | 'confirmed'
  >('cart')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestWhatsApp, setGuestWhatsApp] = useState('')
  const [handoverMode, setHandoverMode] = useState('Drop off at Jaipur store')
  const [garmentNote, setGarmentNote] = useState('')
  const [orderRef, setOrderRef] = useState('')
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const getQty = (id: string) =>
    cart.find((item) => item.pkg.id === id)?.quantity ?? 0

  const addToCart = (pkg: ServicePackage) => {
    setCheckoutStep('cart')
    setCart((prev) => {
      const existing = prev.find((item) => item.pkg.id === pkg.id)
      if (existing) {
        return prev.map((item) =>
          item.pkg.id === pkg.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }
      return [...prev, { pkg, quantity: 1 }]
    })
  }

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.pkg.id === id
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const estimatedTotal = cart.reduce(
    (sum, item) => sum + (item.pkg.unitPriceInr ?? 0) * item.quantity,
    0,
  )
  const hasAssessmentItem = cart.some((item) => item.pkg.unitPriceInr === null)
  const hasOnwardsItem = cart.some((item) => item.pkg.id === 'restore')

  const handleCheckoutSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = `LV-GCARE-${Math.floor(100000 + Math.random() * 900000)}`
    setOrderRef(code)
    setCheckoutStep('confirmed')
  }

  const handleReset = () => {
    setCart([])
    setCheckoutStep('cart')
    setGuestName('')
    setGuestEmail('')
    setGuestWhatsApp('')
    setHandoverMode('Drop off at Jaipur store')
    setGarmentNote('')
    setOrderRef('')
  }

  return (
    <main className="packages-page" ref={pageRef}>
      {/* Section 1: Page Title Banner */}
      <section className="store-banner" aria-label="Service Packages header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-thin">GARMENT </span>
            <span className="store-title-light">CARE</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">Service Packages</span>
        </div>
      </section>

      {/* Section 2: Editorial Intro */}
      <section className="packages-intro-section" data-reveal>
        <p className="packages-intro-copy">
          Good clothes deserve a longer life. Whether your garment needs a
          refresh, a little repair or a new lease of life, we&apos;re here to
          help you keep it going.
        </p>
      </section>

      {/* Section 3: Shop Grid — Left Packages List + Right Cart Panel */}
      <section
        className="packages-shop-section"
        aria-label="Garment care packages"
      >
        <div className="packages-list-col">
          {SERVICE_PACKAGES.map((pkg, index) => {
            const qty = getQty(pkg.id)
            return (
              <article
                key={pkg.id}
                className="package-card"
                data-reveal
                style={{ '--reveal-delay': `${index * 70}ms` } as CSSProperties}
              >
                <div className="package-card-head">
                  <div>
                    <h2 className="package-card-title">
                      {pkg.number} {pkg.name}
                    </h2>
                    <p className="package-card-sub">
                      {pkg.subtitle} | {pkg.priceLabel}
                    </p>
                  </div>
                </div>

                <p className="package-card-desc">{pkg.description}</p>

                {pkg.bullets.length > 0 && (
                  <ul className="garment-care-bullets">
                    {pkg.bullets.map((bullet) => (
                      <li key={bullet}>* {bullet}</li>
                    ))}
                  </ul>
                )}

                {pkg.closingLines.map((line) => (
                  <p key={line} className="package-card-desc">
                    {line}
                  </p>
                ))}

                <div className="package-card-actions">
                  {qty === 0 ? (
                    <button
                      type="button"
                      className="package-add-btn"
                      onClick={() => addToCart(pkg)}
                    >
                      ADD TO CART
                    </button>
                  ) : (
                    <div className="package-qty-control">
                      <button
                        type="button"
                        className="package-qty-btn"
                        aria-label={`Remove one ${pkg.name}`}
                        onClick={() => updateQty(pkg.id, -1)}
                      >
                        −
                      </button>
                      <span className="package-qty-count">
                        {qty} {qty === 1 ? 'GARMENT' : 'GARMENTS'} IN CART
                      </span>
                      <button
                        type="button"
                        className="package-qty-btn"
                        aria-label={`Add one more ${pkg.name}`}
                        onClick={() => updateQty(pkg.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {/* Sticky Cart Summary / Checkout Column */}
        <aside className="packages-cart-col" aria-label="Service cart">
          <div className="packages-cart-box" data-reveal>
            <div className="packages-cart-header">
              <h2 className="packages-cart-title">YOUR CART</h2>
              <span className="packages-cart-count">
                {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>

            {checkoutStep === 'confirmed' ? (
              <div className="giftcard-confirmation" role="status">
                <p className="giftcard-confirmation-title">
                  BOOKING RECEIVED · {orderRef}
                </p>
                <p className="giftcard-confirmation-text">
                  Thank you, <strong>{guestName}</strong>. Your garment care
                  request ({totalItems}{' '}
                  {totalItems === 1 ? 'garment' : 'garments'}) has been noted.
                  Our Jaipur store team will reach out on{' '}
                  <strong>{guestWhatsApp}</strong> / {guestEmail} to coordinate
                  your {handoverMode.toLowerCase()}.
                </p>
                <button
                  type="button"
                  className="giftcard-add-btn"
                  onClick={handleReset}
                >
                  BOOK ANOTHER SERVICE
                </button>
              </div>
            ) : cart.length === 0 ? (
              <p className="packages-cart-empty">
                Select one or more garment care services to add them to your
                cart.
              </p>
            ) : checkoutStep === 'cart' ? (
              <>
                <ul className="packages-cart-items">
                  {cart.map(({ pkg, quantity }) => (
                    <li key={pkg.id} className="packages-cart-item">
                      <div className="packages-cart-item-info">
                        <span className="packages-cart-item-name">
                          {pkg.number} {pkg.name}
                        </span>
                        <span className="packages-cart-item-price">
                          {pkg.unitPriceInr !== null
                            ? `₹${(pkg.unitPriceInr * quantity).toLocaleString('en-IN')}${pkg.id === 'restore' ? ' onwards' : ''}`
                            : 'Price on assessment'}
                        </span>
                      </div>
                      <div className="packages-cart-item-controls">
                        <button
                          type="button"
                          className="packages-cart-mini-btn"
                          aria-label={`Decrease ${pkg.name}`}
                          onClick={() => updateQty(pkg.id, -1)}
                        >
                          −
                        </button>
                        <span className="packages-cart-mini-qty">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="packages-cart-mini-btn"
                          aria-label={`Increase ${pkg.name}`}
                          onClick={() => updateQty(pkg.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="packages-cart-total-row">
                  <span>ESTIMATED TOTAL</span>
                  <span>
                    {estimatedTotal > 0
                      ? `₹${estimatedTotal.toLocaleString('en-IN')}${hasOnwardsItem || hasAssessmentItem ? '+' : ''}`
                      : 'On assessment'}
                  </span>
                </div>

                {hasAssessmentItem && (
                  <p className="packages-cart-note">
                    Final repair quote will be shared after our team assesses
                    the garment.
                  </p>
                )}

                <button
                  type="button"
                  className="giftcard-add-btn"
                  onClick={() => setCheckoutStep('details')}
                >
                  PROCEED TO BOOK
                </button>
              </>
            ) : (
              <form
                className="giftcard-form"
                onSubmit={handleCheckoutSubmit}
              >
                <div className="giftcard-step-top">
                  <button
                    type="button"
                    className="giftcard-back-step-btn"
                    onClick={() => setCheckoutStep('cart')}
                  >
                    EDIT CART ({totalItems})
                  </button>
                </div>

                <div className="giftcard-field">
                  <label htmlFor="pkg-name" className="giftcard-field-label">
                    FULL NAME *
                  </label>
                  <input
                    id="pkg-name"
                    type="text"
                    required
                    className="giftcard-underline-input"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>

                <div className="giftcard-field">
                  <label htmlFor="pkg-email" className="giftcard-field-label">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    id="pkg-email"
                    type="email"
                    required
                    className="giftcard-underline-input"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />
                </div>

                <div className="giftcard-field">
                  <label
                    htmlFor="pkg-whatsapp"
                    className="giftcard-field-label"
                  >
                    WHATSAPP NUMBER *
                  </label>
                  <input
                    id="pkg-whatsapp"
                    type="tel"
                    required
                    placeholder="+91"
                    className="giftcard-underline-input"
                    value={guestWhatsApp}
                    onChange={(e) => setGuestWhatsApp(e.target.value)}
                  />
                </div>

                <div className="giftcard-field">
                  <label
                    htmlFor="pkg-handover"
                    className="giftcard-field-label"
                  >
                    GARMENT HANDOVER *
                  </label>
                  <select
                    id="pkg-handover"
                    className="giftcard-underline-input"
                    value={handoverMode}
                    onChange={(e) => setHandoverMode(e.target.value)}
                  >
                    <option value="Drop off at Jaipur store">
                      Drop off at Jaipur store
                    </option>
                    <option value="Arrange a pick-up (Jaipur)">
                      Arrange a pick-up (Jaipur)
                    </option>
                    <option value="Courier to Jaipur store">
                      Courier to Jaipur store
                    </option>
                  </select>
                </div>

                <div className="giftcard-field">
                  <label htmlFor="pkg-note" className="giftcard-field-label">
                    GARMENT DETAILS / NOTE (OPTIONAL)
                  </label>
                  <textarea
                    id="pkg-note"
                    rows={2}
                    className="giftcard-underline-textarea"
                    value={garmentNote}
                    onChange={(e) => setGarmentNote(e.target.value)}
                  />
                </div>

                <button type="submit" className="giftcard-add-btn">
                  CONFIRM SERVICE BOOKING
                </button>
              </form>
            )}
          </div>
        </aside>
      </section>

      <button
        type="button"
        className={`back-to-top${showTopBtn ? ' is-visible' : ''}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </main>
  )
}
