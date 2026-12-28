import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchServicePackages, fetchSiteSettings } from '../lib/db'
import {
  DEFAULT_SERVICE_PACKAGES,
  isBookablePackage,
  mapDbServicePackage,
  splitDescriptionParagraphs,
  type ServicePackageItem,
} from '../data/servicePackages'

interface ServicePackagesPageProps {
  onNavigate: (path: string) => void
}

export function ServicePackagesPage({ onNavigate }: ServicePackagesPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [packages, setPackages] = useState<ServicePackageItem[]>(
    DEFAULT_SERVICE_PACKAGES,
  )
  const [contactEmail, setContactEmail] = useState('lotus.veda@yahoo.com')
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchServicePackages().then((rows) => {
      if (!rows) return
      setPackages(rows.filter((r) => r.is_active).map(mapDbServicePackage))
    })
    fetchSiteSettings().then((settings) => {
      if (settings?.email) setContactEmail(settings.email)
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const getEnquireHref = (pkg: ServicePackageItem) => {
    const subject = encodeURIComponent(
      `Enquiry: ${pkg.number} ${pkg.name} — Lotus Veda Garment Care`,
    )
    return `mailto:${contactEmail}?subject=${subject}`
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

      {/* Section 3: Clean Single-Column Garment Care Packages (Prices shown on booking page) */}
      <section
        className="packages-single-section"
        aria-label="Garment care packages"
      >
        <div className="packages-list-col">
          {packages.map((pkg, index) => {
            const descParagraphs = splitDescriptionParagraphs(pkg.description)
            const canBook = isBookablePackage(pkg)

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
                    <p className="package-card-sub">{pkg.subtitle}</p>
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

                <div className="package-card-actions">
                  {canBook && (
                    <button
                      type="button"
                      className="package-add-btn"
                      onClick={() => onNavigate(`/service-packages/${pkg.id}`)}
                    >
                      BOOK NOW
                    </button>
                  )}
                  <a
                    href={getEnquireHref(pkg)}
                    className="package-add-btn package-enquire-btn"
                  >
                    ENQUIRE NOW
                  </a>
                </div>
              </article>
            )
          })}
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
