import { useState, type CSSProperties, type FormEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

const MIN_AMOUNT = 1000
const MAX_AMOUNT = 25000
const STEP_AMOUNT = 500

function formatAmount(value: number) {
  return `₹ ${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDisplayDate(isoDate: string) {
  if (!isoDate) return 'DD / MM / YYYY'
  const [year, month, day] = isoDate.split('-')
  if (!year || !month || !day) return isoDate
  return `${day}.${month}.${year}`
}

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function ShopPage() {
  const pageRef = useScrollReveal<HTMLElement>()

  const [step, setStep] = useState<'value' | 'details' | 'confirmed'>('value')
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front')
  const [amount, setAmount] = useState(4500)

  const [fromName, setFromName] = useState('')
  const [toName, setToName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [message, setMessage] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(getTodayIso)
  const [referenceCode, setReferenceCode] = useState('')

  const sliderPercent =
    ((amount - MIN_AMOUNT) / (MAX_AMOUNT - MIN_AMOUNT)) * 100

  const handleProceedToDetails = () => {
    setStep('details')
    setCardSide('back')
  }

  const handleSubmitGiftCard = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = `LV-GC-${Math.floor(100000 + Math.random() * 900000)}`
    setReferenceCode(code)
    setStep('confirmed')
  }

  const handleReset = () => {
    setStep('value')
    setCardSide('front')
    setAmount(4500)
    setFromName('')
    setToName('')
    setRecipientEmail('')
    setMessage('')
    setDeliveryDate(getTodayIso())
    setReferenceCode('')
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
        {/* Left Column: Live Gift Card Front / Back Preview */}
        <div className="giftcard-preview-col" data-reveal>
          <div className="giftcard-stage">
            {cardSide === 'front' ? (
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
            ) : (
              <div
                className="giftcard-canvas giftcard-canvas--back"
                aria-label="Gift Card back live preview"
              >
                <svg
                  className="giftcard-lotus-watermark"
                  viewBox="0 0 220 220"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M110 34C128 34 140 50 140 66C158 60 178 72 180 92C182 108 171 122 158 126C169 138 168 160 152 172C138 182 120 177 110 166C100 177 82 182 68 172C52 160 51 138 62 126C49 122 38 108 40 92C42 72 62 60 80 66C80 50 92 34 110 34Z"
                    stroke="#E8BFC7"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="giftcard-back-top">
                  <p>Value : INR {amount.toLocaleString('en-IN')}</p>
                  <p>Issue date : {formatDisplayDate(deliveryDate)}</p>
                </div>

                <div className="giftcard-back-body">
                  <p className="giftcard-back-to">
                    To, {toName.trim() || 'Recipient'}
                  </p>
                  <p className="giftcard-back-message">
                    {message.trim() ||
                      'A thoughtful gift of handmade pieces, craft, and stories from Lotus Veda.'}
                  </p>
                </div>

                <div className="giftcard-back-bottom">
                  <div className="giftcard-back-terms">
                    <p>Valid in India at Lotus Veda, Jaipur store.</p>
                    <p>
                      Valid for one year from the date sent to the recipient.
                    </p>
                    <p>Non-returnable · Redeemable in a single transaction.</p>
                  </div>
                  <p className="giftcard-back-from">
                    Love, {fromName.trim() || 'You'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="giftcard-side-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={cardSide === 'front'}
              className={`giftcard-side-btn${
                cardSide === 'front' ? ' is-active' : ''
              }`}
              onClick={() => setCardSide('front')}
            >
              FRONT
            </button>
            <span className="giftcard-side-sep" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              role="tab"
              aria-selected={cardSide === 'back'}
              className={`giftcard-side-btn${
                cardSide === 'back' ? ' is-active' : ''
              }`}
              onClick={() => setCardSide('back')}
            >
              BACK
            </button>
          </div>
        </div>

        {/* Right Column: Step 1 (Select Value) OR Step 2 (Personalise & Send) */}
        <div className="giftcard-controls-col" data-reveal>
          {step === 'value' && (
            <div className="giftcard-step" key="step-value">
              <p className="giftcard-label">SELECT A VALUE:</p>

              <div className="giftcard-slider-box">
                <p className="giftcard-amount-display">
                  AMOUNT: {formatAmount(amount)}
                </p>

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
                  The Gift Card will be delivered to the recipient via email.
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
                  onClick={() => {
                    setStep('value')
                    setCardSide('front')
                  }}
                >
                  ← CHANGE VALUE ({formatAmount(amount)})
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
                  RECIPIENT&apos;S EMAIL ADDRESS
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

              <button type="submit" className="giftcard-add-btn">
                ADD
              </button>
            </form>
          )}

          {step === 'confirmed' && (
            <div className="giftcard-confirmation" role="status">
              <p className="giftcard-confirmation-title">
                GIFT CARD ADDED · {referenceCode}
              </p>
              <p className="giftcard-confirmation-text">
                A Lotus Veda Gift Card of{' '}
                <strong>{formatAmount(amount)}</strong> from{' '}
                <strong>{fromName}</strong> to <strong>{toName}</strong> is
                scheduled for email delivery to {recipientEmail} on{' '}
                {formatDisplayDate(deliveryDate)}.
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
    </main>
  )
}
