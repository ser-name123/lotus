import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { useCart } from '../context/CartContext'
import { fetchServicePackages } from '../lib/db'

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

interface ServicePackagesPageProps {
  onNavigate: (path: string) => void
}

export function ServicePackagesPage({ onNavigate }: ServicePackagesPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const { addItem } = useCart()
  const [packages, setPackages] = useState<ServicePackage[]>(SERVICE_PACKAGES)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchServicePackages().then((rows) => {
      if (!rows) return
      setPackages(
        rows
          .filter((r) => r.is_active)
          .map((r) => ({
            id: r.slug,
            number: r.display_number,
            name: r.name,
            subtitle: r.subtitle,
            priceLabel: r.price_label,
            unitPriceInr: r.unit_price_inr,
            description: r.description,
            bullets: r.bullets,
            closingLines: r.closing_lines,
          })),
      )
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleBookNow = (pkg: ServicePackage) => {
    addItem({
      id: pkg.id,
      number: pkg.number,
      name: pkg.name,
      subtitle: pkg.subtitle,
      priceLabel: pkg.priceLabel,
      unitPriceInr: pkg.unitPriceInr,
    })
    onNavigate('/cart')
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

      {/* Section 3: Clean Single-Column Garment Care Packages (No inline cart box) */}
      <section
        className="packages-single-section"
        aria-label="Garment care packages"
      >
        <div className="packages-list-col">
          {packages.map((pkg, index) => (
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
                <button
                  type="button"
                  className="package-add-btn"
                  onClick={() => handleBookNow(pkg)}
                >
                  BOOK NOW
                </button>
              </div>
            </article>
          ))}
        </div>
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
