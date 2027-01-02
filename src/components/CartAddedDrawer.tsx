import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useCart } from '../context/CartContext'
import {
  loadCheckoutSession,
  saveCheckoutSession,
} from '../lib/checkoutSession'

export interface CartDrawerPreviewItem {
  title: string
  priceText: string
  metaText: string
  image?: string
}

interface CartAddedDrawerProps {
  open: boolean
  item: CartDrawerPreviewItem | null
  onClose: () => void
  onCheckout: () => void
  onViewCart: () => void
}

export function CartAddedDrawer({
  open,
  item,
  onClose,
  onCheckout,
  onViewCart,
}: CartAddedDrawerProps) {
  const { items, totalItems, estimatedTotal, updateQuantity, removeItem } =
    useCart()

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = ''
      return
    }
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const handleCheckoutClick = () => {
    if (items.length > 0) {
      const existing = loadCheckoutSession()
      const isSingleGiftCard =
        items.length === 1 &&
        items[0].id.startsWith('gift-card-') &&
        existing?.type === 'gift-card'
      const isSingleEvent =
        items.length === 1 &&
        items[0].id.startsWith('event-') &&
        existing?.type === 'event'

      if (isSingleGiftCard && existing) {
        const gcItem = items[0]
        const gcTotal = (gcItem.unitPriceInr ?? existing.amountInr) * gcItem.quantity
        saveCheckoutSession({
          ...existing,
          amountInr: gcTotal,
          items: [
            {
              ...existing.items[0],
              quantity: gcItem.quantity,
              amountInr: gcTotal,
              image: '/assets/gift-card-back.jpg',
            },
          ],
        })
      } else if (isSingleEvent && existing) {
        const evItem = items[0]
        const evTotal = (evItem.unitPriceInr ?? existing.amountInr) * evItem.quantity
        saveCheckoutSession({
          ...existing,
          amountInr: evTotal,
          items: [
            {
              ...existing.items[0],
              quantity: evItem.quantity,
              amountInr: evTotal,
              image: evItem.image || existing.items[0]?.image,
            },
          ],
          payload: {
            ...existing.payload,
            seats: evItem.quantity,
          },
        })
      } else {
        saveCheckoutSession({
          type: 'service-packages',
          orderRef: `LV-ORDER-${Math.floor(100000 + Math.random() * 900000)}`,
          amountInr: estimatedTotal,
          description: `Lotus Veda Order (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`,
          returnPath: '/shop',
          items: items.map((c) => {
            const isGc = c.id.startsWith('gift-card-')
            const isEv = c.id.startsWith('event-')
            return {
              title: isGc
                ? 'Lotus Veda Gift Card'
                : isEv
                  ? c.name
                  : `${c.number} ${c.name}`,
              subtitle: c.subtitle,
              quantity: c.quantity,
              amountInr: (c.unitPriceInr ?? 0) * c.quantity,
              image:
                c.image || (isGc ? '/assets/gift-card-back.jpg' : undefined),
            }
          }),
          prefill: existing?.prefill ?? {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
          },
          payload: {
            handover_mode: 'Drop off at Jaipur store',
            garment_note: '',
            items: items.map((c) => ({
              id: c.id,
              name: c.id.startsWith('gift-card-')
                ? `GIFT CARD (${c.subtitle})`
                : `${c.number} ${c.name}`,
              quantity: c.quantity,
              priceLabel: c.priceLabel,
            })),
          },
        })
      }
    }
    onCheckout()
  }

  return createPortal(
    <div
      className="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={onClose}
    >
      <aside
        className="cart-drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer-head">
          <h2 className="cart-drawer-title">Cart ({totalItems})</h2>
          <button
            type="button"
            className="cart-drawer-close"
            aria-label="Close cart drawer"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="cart-drawer-list">
          {items.length === 0 && item ? (
            <div className="cart-drawer-item">
              <div className="cart-drawer-thumb-wrap">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="cart-drawer-thumb"
                  />
                ) : (
                  <div className="cart-drawer-thumb cart-drawer-thumb--placeholder">
                    LV
                  </div>
                )}
              </div>
              <div className="cart-drawer-item-info">
                <p className="cart-drawer-item-title">{item.title}</p>
                <p className="cart-drawer-item-meta">{item.metaText}</p>
                <p className="cart-drawer-item-price">{item.priceText}</p>
              </div>
            </div>
          ) : (
            items.map((cartItem) => {
              const isGiftCard = cartItem.id.startsWith('gift-card-')
              const isEvent = cartItem.id.startsWith('event-')
              const thumbSrc =
                cartItem.image ||
                (isGiftCard ? '/assets/gift-card-back.jpg' : undefined)
              const lineTotal = (cartItem.unitPriceInr ?? 0) * cartItem.quantity
              return (
                <div key={cartItem.id} className="cart-drawer-row">
                  <div className="cart-drawer-item">
                    <div className="cart-drawer-thumb-wrap">
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={cartItem.name}
                          className="cart-drawer-thumb"
                        />
                      ) : (
                        <div className="cart-drawer-thumb cart-drawer-thumb--placeholder">
                          LV
                        </div>
                      )}
                    </div>

                    <div className="cart-drawer-item-body">
                      <div className="cart-drawer-item-top">
                        <div>
                          <p className="cart-drawer-item-title">
                            {isGiftCard
                              ? 'Lotus Veda Gift Card'
                              : isEvent
                                ? cartItem.name
                                : `${cartItem.number} ${cartItem.name}`}
                          </p>
                          <p className="cart-drawer-item-meta">
                            {cartItem.subtitle}
                          </p>
                        </div>
                        <p className="cart-drawer-item-price">
                          {cartItem.unitPriceInr
                            ? `Rs.${cartItem.unitPriceInr.toLocaleString('en-IN')}`
                            : cartItem.priceLabel}
                        </p>
                      </div>

                      <div className="cart-drawer-item-controls">
                        <div className="cart-drawer-qty">
                          <button
                            type="button"
                            className="cart-drawer-qty-btn"
                            aria-label={`Decrease ${cartItem.name}`}
                            onClick={() => updateQuantity(cartItem.id, -1)}
                          >
                            −
                          </button>
                          <span className="cart-drawer-qty-val">
                            {cartItem.quantity}
                          </span>
                          <button
                            type="button"
                            className="cart-drawer-qty-btn"
                            aria-label={`Increase ${cartItem.name}`}
                            onClick={() => updateQuantity(cartItem.id, 1)}
                          >
                            +
                          </button>
                        </div>

                        <p className="cart-drawer-item-price">
                          {lineTotal > 0
                            ? `Rs.${lineTotal.toLocaleString('en-IN')}`
                            : cartItem.priceLabel}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cart-drawer-remove-btn"
                    onClick={() => removeItem(cartItem.id)}
                  >
                    REMOVE
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Pinned Bottom Footer (Subtotal + CHECKOUT + VIEW SHOPPING CART) */}
        <div className="cart-drawer-footer">
          <div className="cart-drawer-subtotal">
            <span>Subtotal</span>
            <span>
              Rs.
              {(estimatedTotal > 0
                ? estimatedTotal
                : 0
              ).toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="button"
            className="cart-drawer-checkout-btn"
            disabled={items.length === 0 && !item}
            onClick={handleCheckoutClick}
          >
            CHECKOUT
          </button>

          <button
            type="button"
            className="cart-drawer-view-link"
            onClick={onViewCart}
          >
            VIEW SHOPPING CART
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  )
}
