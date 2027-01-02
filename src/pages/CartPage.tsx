import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useCart } from '../context/CartContext'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { isRazorpayEnabledFor } from '../lib/razorpay'
import { createServicePackageOrder } from '../lib/db'
import { sendNotificationEmail } from '../lib/email'
import { saveCheckoutSession, splitFullName } from '../lib/checkoutSession'

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const PICKUP_TIME_SLOTS = [
  '10:00 AM - 12:00 PM',
  '12:00 PM - 2:00 PM',
  '2:00 PM - 4:00 PM',
  '4:00 PM - 6:00 PM',
  '6:00 PM - 8:00 PM',
]

interface CartPageProps {
  onNavigate: (path: string) => void
}

export function CartPage({ onNavigate }: CartPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const {
    items,
    totalItems,
    estimatedTotal,
    hasAssessmentItem,
    hasOnwardsItem,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestWhatsApp, setGuestWhatsApp] = useState('')
  const [handoverMode, setHandoverMode] = useState('Drop off at Jaipur store')
  const [pickupAddress, setPickupAddress] = useState('')
  const [pickupDate, setPickupDate] = useState(getTodayIso)
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_SLOTS[0])
  const [garmentNote, setGarmentNote] = useState('')
  const [orderRef, setOrderRef] = useState('')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState('')
  const [isPaying] = useState(false)
  const [confirmedCount, setConfirmedCount] = useState(0)

  const isRefreshOnly =
    items.length > 0 && items.every((item) => item.id === 'refresh')

  const handoverOptions = isRefreshOnly
    ? ['Drop off at Jaipur store', 'Arrange a pick-up']
    : [
        'Drop off at Jaipur store',
        'Arrange a pick-up',
        'Courier to Jaipur store',
      ]

  useEffect(() => {
    if (!handoverOptions.includes(handoverMode)) {
      setHandoverMode(handoverOptions[0])
    }
  }, [isRefreshOnly, handoverMode])

  const handleBackToServices = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/service-packages')
  }

  const isPickupSelected = handoverMode === 'Arrange a pick-up'

  const saveOrderToDb = (code: string) => {
    const handoverSummary = isPickupSelected
      ? `${handoverMode} · ${pickupDate} (${pickupTime})`
      : handoverMode
    const combinedNote = isPickupSelected
      ? `Pick-up Address: ${pickupAddress.trim()}${garmentNote.trim() ? ` | Note: ${garmentNote.trim()}` : ''}`
      : garmentNote.trim()

    createServicePackageOrder({
      order_ref: code,
      guest_name: guestName,
      guest_email: guestEmail,
      guest_whatsapp: guestWhatsApp,
      handover_mode: handoverSummary,
      garment_note: combinedNote,
      items: items.map((c) => ({
        id: c.id,
        name: `${c.number} ${c.name}`,
        quantity: c.quantity,
        priceLabel: c.priceLabel,
      })),
      estimated_total_inr: estimatedTotal,
    }).catch(() => {})

    sendNotificationEmail({
      to: guestEmail.trim(),
      subject: `Garment Care Request · ${code}`,
      customerName: guestName.trim(),
      heading: 'Garment Care Request Received',
      orderRef: code,
      summaryLines: [
        `Handover: ${handoverSummary}`,
        ...(guestWhatsApp.trim() ? [`Phone / WhatsApp: ${guestWhatsApp.trim()}`] : []),
        ...(combinedNote ? [`Details: ${combinedNote}`] : []),
        ...items.map((c) => `• ${c.number} ${c.name} × ${c.quantity} (${c.priceLabel})`),
      ],
    })
  }

  const handleCheckoutSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isPaying || items.length === 0) return
    setPaymentError('')
    const code = `LV-GCARE-${Math.floor(100000 + Math.random() * 900000)}`
    const countSnapshot = totalItems

    if (estimatedTotal > 0) {
      const { firstName, lastName } = splitFullName(guestName)
      const handoverSummary = isPickupSelected
        ? `${handoverMode} · ${pickupDate} (${pickupTime})`
        : handoverMode
      const combinedNote = isPickupSelected
        ? `Pick-up Address: ${pickupAddress.trim()}${garmentNote.trim() ? ` | Note: ${garmentNote.trim()}` : ''}`
        : garmentNote.trim()

      saveCheckoutSession({
        type: 'service-packages',
        orderRef: code,
        amountInr: estimatedTotal,
        description: `Lotus Veda Garment Care (${countSnapshot} ${countSnapshot === 1 ? 'garment' : 'garments'})`,
        returnPath: '/service-packages',
        items: items.map((c) => ({
          title: `${c.number} ${c.name}`,
          subtitle: `${c.subtitle} · ${handoverMode}`,
          quantity: c.quantity,
          amountInr: (c.unitPriceInr ?? 0) * c.quantity,
        })),
        prefill: {
          firstName,
          lastName,
          email: guestEmail,
          phone: guestWhatsApp,
          address: isPickupSelected ? pickupAddress.trim() : '',
        },
        payload: {
          handover_mode: handoverSummary,
          garment_note: combinedNote,
          items: items.map((c) => ({
            id: c.id,
            name: `${c.number} ${c.name}`,
            quantity: c.quantity,
            priceLabel: c.priceLabel,
          })),
        },
      })
      onNavigate('/checkout')
      return
    }

    saveOrderToDb(code)
    setPaymentId(null)
    setConfirmedCount(countSnapshot)
    setOrderRef(code)
    clearCart()
  }

  return (
    <main className="packages-page" ref={pageRef}>
      {/* Section 1: YOUR CART Title Banner */}
      <section className="store-banner" aria-label="Cart header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-thin">YOUR </span>
            <span className="store-title-light">CART</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">
            {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
          </span>
        </div>
      </section>

      <section className="cart-breadcrumb-section" data-reveal>
        <a
          href="/service-packages"
          className="register-back-link"
          data-text="ADD MORE SERVICES"
          onClick={handleBackToServices}
        >
          ADD MORE SERVICES
        </a>
      </section>

      <section className="packages-shop-section" aria-label="Cart and checkout">
        {orderRef ? (
          <div className="giftcard-confirmation" role="status">
            <p className="giftcard-confirmation-title">
              BOOKING RECEIVED · {orderRef}
              {paymentId ? ` · ${paymentId}` : ''}
            </p>
            <p className="giftcard-confirmation-text">
              Thank you, <strong>{guestName}</strong>. Your garment care request
              ({confirmedCount} {confirmedCount === 1 ? 'garment' : 'garments'})
              has been saved. Our Jaipur store team will reach out on{' '}
              <strong>{guestWhatsApp}</strong> / {guestEmail} to coordinate your{' '}
              {handoverMode.toLowerCase()}.
            </p>
            <button
              type="button"
              className="giftcard-add-btn"
              onClick={() => onNavigate('/service-packages')}
            >
              BACK TO GARMENT CARE
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty-state" data-reveal>
            <p className="packages-intro-copy">
              Your cart is currently empty. Choose a garment care service to
              begin your booking.
            </p>
            <button
              type="button"
              className="package-add-btn"
              onClick={() => onNavigate('/service-packages')}
            >
              BROWSE GARMENT CARE
            </button>
          </div>
        ) : (
          <>
            {/* Left Column: Selected Services */}
            <div className="packages-list-col" data-reveal>
              {items.map((item) => (
                <article key={item.id} className="package-card">
                  <div className="cart-item-row">
                    <div>
                      <h2 className="package-card-title">
                        {item.number} {item.name}
                      </h2>
                      <p className="package-card-sub">
                        {item.subtitle} | {item.priceLabel}
                      </p>
                    </div>

                    <div className="cart-item-controls">
                      <div className="package-qty-control">
                        <button
                          type="button"
                          className="package-qty-btn"
                          aria-label={`Decrease ${item.name}`}
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          −
                        </button>
                        <span className="package-qty-count">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="package-qty-btn"
                          aria-label={`Increase ${item.name}`}
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="giftcard-back-step-btn"
                        onClick={() => removeItem(item.id)}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              <div className="cart-summary-footer">
                <div className="packages-cart-total-row">
                  <span>ESTIMATED TOTAL</span>
                  <span>
                    {estimatedTotal > 0
                      ? `₹${estimatedTotal.toLocaleString('en-IN')}${hasOnwardsItem || hasAssessmentItem ? '+' : ''}`
                      : 'Price on assessment'}
                  </span>
                </div>
                {hasAssessmentItem && (
                  <p className="packages-cart-note">
                    Final repair quote will be shared after our team assesses
                    the garment.
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Booking Details Form */}
            <aside className="packages-cart-col" aria-label="Booking details">
              <form
                className="packages-cart-box giftcard-form"
                onSubmit={handleCheckoutSubmit}
                data-reveal
              >
                <div className="packages-cart-header">
                  <h2 className="packages-cart-title">BOOKING DETAILS</h2>
                </div>

                <div className="giftcard-field">
                  <label htmlFor="cart-name" className="giftcard-field-label">
                    FULL NAME *
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    required
                    className="giftcard-underline-input"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>

                <div className="giftcard-field">
                  <label htmlFor="cart-email" className="giftcard-field-label">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    id="cart-email"
                    type="email"
                    required
                    className="giftcard-underline-input"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />
                </div>

                <div className="giftcard-field">
                  <label
                    htmlFor="cart-whatsapp"
                    className="giftcard-field-label"
                  >
                    WHATSAPP NUMBER *
                  </label>
                  <input
                    id="cart-whatsapp"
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
                    htmlFor="cart-handover"
                    className="giftcard-field-label"
                  >
                    GARMENT HANDOVER *
                  </label>
                  <select
                    id="cart-handover"
                    className="giftcard-underline-input"
                    value={handoverMode}
                    onChange={(e) => setHandoverMode(e.target.value)}
                  >
                    {handoverOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {isPickupSelected && (
                  <>
                    <div className="giftcard-field">
                      <label
                        htmlFor="cart-pickup-address"
                        className="giftcard-field-label"
                      >
                        PICK-UP ADDRESS *
                      </label>
                      <textarea
                        id="cart-pickup-address"
                        rows={2}
                        required
                        placeholder="House / Flat no., Street, Area, Landmark, Pincode"
                        className="giftcard-underline-textarea"
                        value={pickupAddress}
                        onChange={(e) => setPickupAddress(e.target.value)}
                      />
                    </div>

                    <div className="services-modal-row">
                      <div className="giftcard-field">
                        <label
                          htmlFor="cart-pickup-date"
                          className="giftcard-field-label"
                        >
                          PREFERRED DATE *
                        </label>
                        <input
                          id="cart-pickup-date"
                          type="date"
                          required
                          min={getTodayIso()}
                          className="giftcard-underline-input"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                        />
                      </div>

                      <div className="giftcard-field">
                        <label
                          htmlFor="cart-pickup-time"
                          className="giftcard-field-label"
                        >
                          PREFERRED TIME *
                        </label>
                        <select
                          id="cart-pickup-time"
                          required
                          className="giftcard-underline-input"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                        >
                          {PICKUP_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="giftcard-field">
                  <label htmlFor="cart-note" className="giftcard-field-label">
                    GARMENT DETAILS / NOTE (OPTIONAL)
                  </label>
                  <textarea
                    id="cart-note"
                    rows={2}
                    className="giftcard-underline-textarea"
                    value={garmentNote}
                    onChange={(e) => setGarmentNote(e.target.value)}
                  />
                </div>

                {paymentError && (
                  <p className="register-tax-note" role="alert">
                    {paymentError}
                  </p>
                )}

                <button
                  type="submit"
                  className="giftcard-add-btn"
                  disabled={isPaying}
                >
                  {isPaying
                    ? 'OPENING RAZORPAY...'
                    : isRazorpayEnabledFor('service-packages') &&
                        estimatedTotal > 0
                      ? `PAY ₹${estimatedTotal.toLocaleString('en-IN')} & BOOK`
                      : 'CONFIRM BOOKING'}
                </button>
              </form>
            </aside>
          </>
        )}
      </section>
    </main>
  )
}
