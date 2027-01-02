import { useState, type CSSProperties, type FormEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { useCurrency } from '../context/CurrencyContext'
import { useCart } from '../context/CartContext'
import { createGiftCardOrder } from '../lib/db'
import { sendNotificationEmail } from '../lib/email'
import { saveCheckoutSession, splitFullName } from '../lib/checkoutSession'
import {
  CartAddedDrawer,
  type CartDrawerPreviewItem,
} from '../components/CartAddedDrawer'

const MIN_AMOUNT = 2500
const MAX_AMOUNT = 100000
const STEP_AMOUNT = 500

function formatDisplayDate(isoDate: string) {
  if (!isoDate) return '00.00.26'
  const [year, month, day] = isoDate.split('-')
  if (!year || !month || !day) return isoDate
  return `${day}.${month}.${year.slice(-2)}`
}

function getValidUptoDate(isoDate: string) {
  if (!isoDate) return '00.00.27'
  const [yearStr, monthStr, dayStr] = isoDate.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)
  if (!year || !month || !day) return isoDate
  const expiry = new Date(year + 1, month - 1, day)
  const ey = String(expiry.getFullYear()).slice(-2)
  const em = String(expiry.getMonth() + 1).padStart(2, '0')
  const ed = String(expiry.getDate()).padStart(2, '0')
  return `${ed}.${em}.${ey}`
}

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

interface ShopPageProps {
  onNavigate?: (path: string) => void
}

export function ShopPage({ onNavigate }: ShopPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const { formatPrice } = useCurrency()
  const { addItem } = useCart()

  const [step, setStep] = useState<'value' | 'details' | 'confirmed'>('value')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerItem, setDrawerItem] = useState<CartDrawerPreviewItem | null>(
    null,
  )
  const [amount, setAmount] = useState(MIN_AMOUNT)

  const [fromName, setFromName] = useState('')
  const [toName, setToName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [recipientWhatsApp, setRecipientWhatsApp] = useState('')
  const [message, setMessage] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(getTodayIso)
  const [referenceCode, setReferenceCode] = useState('')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState('')
  const [isPaying] = useState(false)

  const sliderPercent =
    ((amount - MIN_AMOUNT) / (MAX_AMOUNT - MIN_AMOUNT)) * 100

  const handleProceedToDetails = () => {
    setStep('details')
  }

  const getValidUptoIso = (isoDate: string) => {
    const [y, m, d] = isoDate.split('-').map(Number)
    if (!y || !m || !d) return isoDate
    const dt = new Date(y + 1, m - 1, d)
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
  }

  const persistGiftCard = (code: string) => {
    createGiftCardOrder({
      reference_code: code,
      amount_inr: amount,
      from_name: fromName,
      to_name: toName,
      recipient_email: recipientEmail,
      recipient_whatsapp: recipientWhatsApp,
      message,
      delivery_date: deliveryDate,
      valid_upto: getValidUptoIso(deliveryDate),
    }).catch(() => {})

    sendNotificationEmail({
      to: recipientEmail.trim(),
      subject: `Lotus Veda Gift Card · ${code}`,
      customerName: fromName.trim() || toName.trim() || 'Guest',
      heading: 'Lotus Veda Gift Card Confirmed',
      orderRef: code,
      summaryLines: [
        `Amount: ₹${amount.toLocaleString('en-IN')}.00`,
        `From: ${fromName}`,
        `To: ${toName}`,
        `Delivery Date: ${formatDisplayDate(deliveryDate)}`,
        ...(recipientWhatsApp.trim() ? [`WhatsApp: ${recipientWhatsApp.trim()}`] : []),
        ...(message.trim() ? [`Message: ${message.trim()}`] : []),
      ],
    })
  }

  const handleSubmitGiftCard = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isPaying) return
    setPaymentError('')
    const code = `LV-GC-${Math.floor(100000 + Math.random() * 900000)}`

    if (onNavigate) {
      const { firstName, lastName } = splitFullName(fromName)
      saveCheckoutSession({
        type: 'gift-card',
        orderRef: code,
        amountInr: amount,
        description: `Lotus Veda Gift Card for ${toName}`,
        returnPath: '/shop',
        items: [
          {
            title: 'Lotus Veda Gift Card',
            subtitle: `For ${toName} · Delivery ${formatDisplayDate(deliveryDate)}`,
            quantity: 1,
            amountInr: amount,
            image: '/assets/gift-card-back.jpg',
          },
        ],
        prefill: {
          firstName,
          lastName,
          email: recipientEmail,
          phone: recipientWhatsApp,
        },
        payload: {
          from_name: fromName,
          to_name: toName,
          recipient_email: recipientEmail,
          recipient_whatsapp: recipientWhatsApp,
          message,
          delivery_date: deliveryDate,
          valid_upto: getValidUptoIso(deliveryDate),
        },
      })
      addItem({
        id: `gift-card-${amount}-${toName.trim().toLowerCase() || 'guest'}`,
        number: 'GC.',
        name: 'GIFT CARD',
        subtitle: `For ${toName.trim() || 'Recipient'}`,
        priceLabel: `₹${amount.toLocaleString('en-IN')}`,
        unitPriceInr: amount,
      })
      setDrawerItem({
        title: 'Lotus Veda Gift Card',
        priceText: `Rs.${amount.toLocaleString('en-IN')}`,
        metaText: `For ${toName.trim() || 'Recipient'} · ${formatDisplayDate(deliveryDate)}`,
        image: '/assets/gift-card-back.jpg',
      })
      setDrawerOpen(true)
      return
    }

    persistGiftCard(code)
    setPaymentId(null)
    setReferenceCode(code)
    setStep('confirmed')
  }

  const handleReset = () => {
    setStep('value')
    setAmount(MIN_AMOUNT)
    setFromName('')
    setToName('')
    setRecipientEmail('')
    setRecipientWhatsApp('')
    setMessage('')
    setDeliveryDate(getTodayIso())
    setReferenceCode('')
    setPaymentId(null)
    setPaymentError('')
  }

  return (
    <main className="shop-page" ref={pageRef}>
      {/* Section 1: Page Title Banner */}
      <section className="store-banner" aria-label="Gift Card header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">GIFT </span>
            <span className="store-title-thin">CARD</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="Lotus Veda ethos"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">Take care of the garments-</span>
          <span className="store-meta-light">Repair Reuse</span>
        </div>
      </section>

      {/* Section 2: Interactive 2-Step Gift Card Flow */}
      <section className="giftcard-section" aria-label="Gift Card configurator">
        {/* Left Column: BACK FIRST, THEN FRONT */}
        <div className="giftcard-preview-col" data-reveal>
          <div className="giftcard-dual-stack">
            {/* Back Card First (with client's new artwork + live overlay) */}
            <div className="giftcard-stage">
              <div
                className="giftcard-canvas giftcard-canvas--back-art"
                aria-label="Gift Card back live preview"
              >
                <img
                  src="/assets/gift-card-back.jpg"
                  alt="Lotus Veda Gift Card back artwork"
                  className="giftcard-back-art-img"
                />
                <div className="giftcard-back-art-overlay">
                  <div className="giftcard-back-art-meta">
                    <p className="giftcard-back-art-value">
                      Value : {formatPrice(amount)}
                    </p>
                    <p>Issue date : {formatDisplayDate(deliveryDate)}</p>
                    <p>Valid upto : {getValidUptoDate(deliveryDate)}</p>
                  </div>

                  <div className="giftcard-back-art-to">
                    <p>To, {toName.trim() || ''}</p>
                    {message.trim() && (
                      <p className="giftcard-back-art-msg">{message}</p>
                    )}
                  </div>

                  <div className="giftcard-back-art-love">
                    <p>Love,</p>
                    {fromName.trim() && <p>{fromName.trim()}</p>}
                  </div>
                </div>
              </div>
              <span className="giftcard-face-label">BACK</span>
            </div>

            {/* Front Card Second */}
            <div className="giftcard-stage">
              <div
                className="giftcard-canvas giftcard-canvas--front"
                aria-label="Gift Card front preview"
              >
                <span className="giftcard-front-title">GIFT CARD</span>
                <img
                  src="/assets/lotus-veda-logo.png"
                  alt="Lotus Veda"
                  className="giftcard-front-logo"
                />
              </div>
              <span className="giftcard-face-label">FRONT</span>
            </div>
          </div>
        </div>

        {/* Right Column: Step 1 (Select Value) OR Step 2 (Personalise & Send) */}
        <div className="giftcard-controls-col" data-reveal>
          {step === 'value' && (
            <div className="giftcard-step" key="step-value">
              <p className="giftcard-label">SELECT A VALUE:</p>

              <div className="giftcard-slider-box">
                <div className="amount-currency-row">
                  <p className="giftcard-amount-display">
                    AMOUNT: {formatPrice(amount, true)}
                  </p>
                </div>

                <div className="giftcard-slider-row">
                  <button
                    type="button"
                    className="giftcard-slider-btn"
                    aria-label="Decrease gift card value"
                    disabled={amount <= MIN_AMOUNT}
                    onClick={() =>
                      setAmount((prev) =>
                        Math.max(MIN_AMOUNT, prev - STEP_AMOUNT),
                      )
                    }
                  >
                    −
                  </button>

                  <input
                    type="range"
                    min={MIN_AMOUNT}
                    max={MAX_AMOUNT}
                    step={STEP_AMOUNT}
                    value={amount}
                    aria-label="Gift card amount"
                    className="giftcard-range"
                    style={
                      {
                        '--slider-pct': `${sliderPercent}%`,
                      } as CSSProperties
                    }
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />

                  <button
                    type="button"
                    className="giftcard-slider-btn"
                    aria-label="Increase gift card value"
                    disabled={amount >= MAX_AMOUNT}
                    onClick={() =>
                      setAmount((prev) =>
                        Math.min(MAX_AMOUNT, prev + STEP_AMOUNT),
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <div className="giftcard-range-bounds">
                  <span>{formatPrice(MIN_AMOUNT)}</span>
                  <span>{formatPrice(MAX_AMOUNT)}</span>
                </div>
              </div>

              <button
                type="button"
                className="giftcard-add-btn"
                onClick={handleProceedToDetails}
              >
                ADD
              </button>

              <div className="giftcard-terms">
                <p className="giftcard-terms-lead">
                  The Gift Card will be delivered to the recipient via email and
                  WhatsApp.
                </p>
                <p>Valid in India at Lotus Veda, Jaipur store.</p>
                <p>
                  The Gift Card is valid for one year from the date it is sent
                  to the recipient.
                </p>
                <p>
                  Once purchased, a Gift Card cannot be returned to lotus veda.
                </p>
                <p>
                  The entire value of the Gift Card must be redeemed in a single
                  transaction.
                </p>
              </div>
            </div>
          )}

          {step === 'details' && (
            <form
              className="giftcard-step giftcard-form"
              key="step-details"
              onSubmit={handleSubmitGiftCard}
            >
              <div className="giftcard-step-top">
                <button
                  type="button"
                  className="giftcard-back-step-btn"
                  onClick={() => setStep('value')}
                >
                  CHANGE VALUE ({formatPrice(amount, true)})
                </button>
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-from" className="giftcard-field-label">
                  FROM
                </label>
                <input
                  id="gc-from"
                  type="text"
                  required
                  className="giftcard-underline-input"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                />
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-to" className="giftcard-field-label">
                  TO
                </label>
                <input
                  id="gc-to"
                  type="text"
                  required
                  className="giftcard-underline-input"
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                />
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-email" className="giftcard-field-label">
                  RECIPIENT&apos;S EMAIL ADDRESS *
                </label>
                <input
                  id="gc-email"
                  type="email"
                  required
                  className="giftcard-underline-input"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-whatsapp" className="giftcard-field-label">
                  RECIPIENT&apos;S WHATSAPP NUMBER *
                </label>
                <input
                  id="gc-whatsapp"
                  type="tel"
                  required
                  placeholder="+91"
                  className="giftcard-underline-input"
                  value={recipientWhatsApp}
                  onChange={(e) => setRecipientWhatsApp(e.target.value)}
                />
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-message" className="giftcard-field-label">
                  NOTE/ MESSAGE TO WRITE ON THE GIFT CARD
                </label>
                <textarea
                  id="gc-message"
                  rows={2}
                  maxLength={180}
                  className="giftcard-underline-textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="giftcard-field">
                <label htmlFor="gc-date" className="giftcard-field-label">
                  DELIVERY DATE
                </label>
                <input
                  id="gc-date"
                  type="date"
                  required
                  min={getTodayIso()}
                  className="giftcard-underline-input"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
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
                ADD TO CART
              </button>
            </form>
          )}

          {step === 'confirmed' && (
            <div className="giftcard-confirmation" role="status">
              <p className="giftcard-confirmation-title">
                GIFT CARD ADDED · {referenceCode}
                {paymentId ? ` · ${paymentId}` : ''}
              </p>
              <p className="giftcard-confirmation-text">
                A Lotus Veda Gift Card of{' '}
                <strong>{formatPrice(amount, true)}</strong> from{' '}
                <strong>{fromName}</strong> to <strong>{toName}</strong> is
                scheduled for delivery to {recipientEmail} and WhatsApp{' '}
                {recipientWhatsApp} on {formatDisplayDate(deliveryDate)} (valid
                upto {getValidUptoDate(deliveryDate)}).
              </p>
              <button
                type="button"
                className="giftcard-add-btn"
                onClick={handleReset}
              >
                CREATE ANOTHER GIFT CARD
              </button>
            </div>
          )}
        </div>
      </section>

      <CartAddedDrawer
        open={drawerOpen}
        item={drawerItem}
        onClose={() => setDrawerOpen(false)}
        onCheckout={() => {
          setDrawerOpen(false)
          onNavigate?.('/checkout')
        }}
        onViewCart={() => {
          setDrawerOpen(false)
          onNavigate?.('/cart')
        }}
      />
    </main>
  )
}
