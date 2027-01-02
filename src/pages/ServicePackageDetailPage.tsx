import {
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { useCart } from '../context/CartContext'
import { fetchServicePackages } from '../lib/db'
import {
  CartAddedDrawer,
  type CartDrawerPreviewItem,
} from '../components/CartAddedDrawer'
import { saveCheckoutSession } from '../lib/checkoutSession'
import {
  DEFAULT_SERVICE_PACKAGES,
  mapDbServicePackage,
  splitDescriptionParagraphs,
  type ServicePackageItem,
} from '../data/servicePackages'

interface ServicePackageDetailPageProps {
  slug: string
  onNavigate: (path: string) => void
}

export function ServicePackageDetailPage({
  slug,
  onNavigate,
}: ServicePackageDetailPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const { addItem, totalItems } = useCart()
  const [packages, setPackages] = useState<ServicePackageItem[]>(
    DEFAULT_SERVICE_PACKAGES,
  )
  const [quantity, setQuantity] = useState(1)
  const [addedCount, setAddedCount] = useState<number | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerItem, setDrawerItem] = useState<CartDrawerPreviewItem | null>(
    null,
  )

  useEffect(() => {
    setQuantity(1)
    setAddedCount(null)
  }, [slug])

  useEffect(() => {
    fetchServicePackages().then((rows) => {
      if (!rows) return
      setPackages(rows.filter((r) => r.is_active).map(mapDbServicePackage))
    })
  }, [])

  const pkg =
    packages.find((p) => p.id === slug) ??
    packages.find((p) => p.id === 'refresh') ??
    DEFAULT_SERVICE_PACKAGES[0]

  const descParagraphs = splitDescriptionParagraphs(pkg.description)
  const isOnwards =
    pkg.id === 'restore' || pkg.priceLabel.toLowerCase().includes('onwards')
  const lineTotal = pkg.unitPriceInr ? pkg.unitPriceInr * quantity : null

  const handleBack = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/service-packages')
  }

  const handleAddToCart = () => {
    addItem(
      {
        id: pkg.id,
        number: pkg.number,
        name: pkg.name,
        subtitle: pkg.subtitle,
        priceLabel: pkg.priceLabel,
        unitPriceInr: pkg.unitPriceInr,
      },
      quantity,
    )
    setAddedCount(quantity)
    const total = (pkg.unitPriceInr ?? 0) * quantity
    saveCheckoutSession({
      type: 'service-packages',
      orderRef: `LV-GCARE-${Math.floor(100000 + Math.random() * 900000)}`,
      amountInr: total,
      description: `${pkg.number} ${pkg.name} (${quantity} ${quantity === 1 ? 'garment' : 'garments'})`,
      returnPath: '/service-packages',
      items: [
        {
          title: `${pkg.number} ${pkg.name}`,
          subtitle: `${pkg.subtitle} · ${quantity} ${quantity === 1 ? 'garment' : 'garments'}`,
          quantity,
          amountInr: total,
        },
      ],
      prefill: { firstName: '', lastName: '', email: '', phone: '' },
      payload: {
        handover_mode: 'Drop off at Jaipur store',
        garment_note: '',
        items: [
          {
            id: pkg.id,
            name: `${pkg.number} ${pkg.name}`,
            quantity,
            priceLabel: pkg.priceLabel,
          },
        ],
      },
    })
    setDrawerItem({
      title: `${pkg.number} ${pkg.name}`,
      priceText:
        total > 0 ? `Rs.${total.toLocaleString('en-IN')}` : pkg.priceLabel,
      metaText: `${pkg.subtitle} · ${quantity} ${quantity === 1 ? 'garment' : 'garments'}`,
    })
    setDrawerOpen(true)
  }

  return (
    <main className="packages-page" ref={pageRef}>
      {/* Section 1: Page Title Banner */}
      <section className="store-banner" aria-label="Service Package detail header">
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
          <span className="store-meta-light">
            {pkg.number} {pkg.name}
          </span>
        </div>
      </section>

      {/* Back Link */}
      <section className="cart-breadcrumb-section" data-reveal>
        <a
          href="/service-packages"
          className="register-back-link"
          data-text="BACK TO GARMENT CARE"
          onClick={handleBack}
        >
          BACK TO GARMENT CARE
        </a>
      </section>

      {/* Two-Column Detail & Add-to-Cart Section */}
      <section
        className="packages-shop-section"
        aria-label={`${pkg.name} booking details`}
      >
        <div className="packages-list-col" data-reveal>
          <article className="package-card package-card--detail">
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

            {descParagraphs.map((paragraph) => (
              <p key={paragraph} className="package-card-desc">
                {paragraph}
              </p>
            ))}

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
          </article>
        </div>

        {/* Right Column: Price + Quantity + Explicit Add to Cart */}
        <aside className="packages-cart-col" aria-label="Book service">
          <div className="packages-cart-box" data-reveal>
            <div className="packages-cart-header">
              <h2 className="packages-cart-title">BOOK THIS SERVICE</h2>
              <span className="packages-cart-count">{pkg.priceLabel}</span>
            </div>

            <div className="package-detail-price-row">
              <span className="package-detail-price-label">COST</span>
              <span className="package-detail-price-val">
                {lineTotal !== null
                  ? `₹${lineTotal.toLocaleString('en-IN')}${isOnwards ? ' onwards' : ''}`
                  : pkg.priceLabel}
              </span>
            </div>

            <div className="package-detail-qty-row">
              <span className="package-detail-price-label">GARMENTS</span>
              <div className="package-qty-control">
                <button
                  type="button"
                  className="package-qty-btn"
                  aria-label="Decrease garment count"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="package-qty-count">{quantity}</span>
                <button
                  type="button"
                  className="package-qty-btn"
                  aria-label="Increase garment count"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              className="giftcard-add-btn"
              onClick={handleAddToCart}
            >
              ADD TO CART
            </button>

            {addedCount !== null && (
              <div className="package-added-notice" role="status">
                <p className="packages-cart-note">
                  Added {addedCount} {addedCount === 1 ? 'garment' : 'garments'}{' '}
                  ({pkg.name}) to your cart.
                </p>
                <button
                  type="button"
                  className="package-add-btn package-view-cart-btn"
                  onClick={() => onNavigate('/cart')}
                >
                  VIEW CART ({totalItems})
                </button>
              </div>
            )}
          </div>
        </aside>
      </section>

      <CartAddedDrawer
        open={drawerOpen}
        item={drawerItem}
        onClose={() => setDrawerOpen(false)}
        onCheckout={() => {
          setDrawerOpen(false)
          onNavigate('/checkout')
        }}
        onViewCart={() => {
          setDrawerOpen(false)
          onNavigate('/cart')
        }}
      />
    </main>
  )
}
