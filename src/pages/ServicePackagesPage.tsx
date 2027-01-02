import {
  useEffect,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import {
  createRepairEnquiry,
  fetchServicePackages,
  fetchSiteSettings,
  uploadRepairEnquiryPhoto,
} from '../lib/db'
import { sendNotificationEmail } from '../lib/email'
import {
  DEFAULT_SERVICE_PACKAGES,
  isBookablePackage,
  mapDbServicePackage,
  splitDescriptionParagraphs,
  type ServicePackageItem,
} from '../data/servicePackages'

interface RepairPhotoPreview {
  id: string
  file: File
  previewUrl: string
}

interface ServicePackagesPageProps {
  onNavigate: (path: string) => void
}

export function ServicePackagesPage({ onNavigate }: ServicePackagesPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [packages, setPackages] = useState<ServicePackageItem[]>(
    DEFAULT_SERVICE_PACKAGES,
  )
  const [contactEmail, setContactEmail] = useState('services@lotusveda.in')
  const [showTopBtn, setShowTopBtn] = useState(false)

  // 02. REPAIR Enquiry Modal State
  const [repairModalOpen, setRepairModalOpen] = useState(false)
  const [repairName, setRepairName] = useState('')
  const [repairEmail, setRepairEmail] = useState('')
  const [repairMobile, setRepairMobile] = useState('')
  const [repairComment, setRepairComment] = useState('')
  const [repairPhotos, setRepairPhotos] = useState<RepairPhotoPreview[]>([])
  const [repairSubmitting, setRepairSubmitting] = useState(false)
  const [repairError, setRepairError] = useState('')
  const [repairRef, setRepairRef] = useState('')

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

  useEffect(() => {
    if (!repairModalOpen) {
      document.body.style.overflow = ''
      return
    }
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRepairModal()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [repairModalOpen])

  const closeRepairModal = () => {
    repairPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl))
    setRepairModalOpen(false)
    setRepairName('')
    setRepairEmail('')
    setRepairMobile('')
    setRepairComment('')
    setRepairPhotos([])
    setRepairError('')
    setRepairRef('')
    setRepairSubmitting(false)
  }

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const next = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }))
    setRepairPhotos((prev) => [...prev, ...next])
    e.target.value = ''
  }

  const handleRemovePhoto = (id: string) => {
    setRepairPhotos((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((p) => p.id !== id)
    })
  }

  const handleRepairSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (repairSubmitting) return
    setRepairError('')
    setRepairSubmitting(true)
    try {
      const uploadedUrls: string[] = []
      for (const item of repairPhotos) {
        const url = await uploadRepairEnquiryPhoto(item.file)
        uploadedUrls.push(url)
      }
      const refCode = `LV-REP-${Math.floor(100000 + Math.random() * 900000)}`
      const ok = await createRepairEnquiry({
        enquiry_ref: refCode,
        guest_name: repairName.trim(),
        guest_email: repairEmail.trim(),
        guest_mobile: repairMobile.trim(),
        photo_urls: uploadedUrls,
        comment: repairComment.trim(),
      })
      if (!ok) {
        throw new Error('Could not save enquiry. Please try again.')
      }
      sendNotificationEmail({
        to: repairEmail.trim(),
        subject: `Repair Enquiry Received · ${refCode}`,
        customerName: repairName.trim(),
        heading: 'Garment Repair Enquiry Received',
        orderRef: refCode,
        summaryLines: [
          `Mobile: ${repairMobile.trim()}`,
          `Photos Attached: ${uploadedUrls.length}`,
          ...(repairComment.trim()
            ? [`Comment: ${repairComment.trim()}`]
            : []),
          'Our Jaipur studio team will assess your garment and share the estimated cost before proceeding.',
        ],
      })
      setRepairRef(refCode)
    } catch (err) {
      setRepairError(
        err instanceof Error ? err.message : 'Submission failed. Please retry.',
      )
    } finally {
      setRepairSubmitting(false)
    }
  }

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
            const isRepair = pkg.id === 'repair'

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
                  {isRepair ? (
                    <button
                      type="button"
                      className="package-add-btn package-enquire-btn"
                      onClick={() => setRepairModalOpen(true)}
                    >
                      ENQUIRE NOW
                    </button>
                  ) : (
                    <a
                      href={getEnquireHref(pkg)}
                      className="package-add-btn package-enquire-btn"
                    >
                      ENQUIRE NOW
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* 02. REPAIR Enquiry Modal (Name, Email, Mobile, Multiple Photos, Comment) */}
      {repairModalOpen &&
        createPortal(
          <div
            className="journal-reader-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="02. REPAIR Enquiry"
            onClick={closeRepairModal}
          >
            <article
              className="journal-reader-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="journal-reader-top">
                <span className="journal-reader-meta">
                  02 · REPAIR ENQUIRY
                </span>
                <button
                  type="button"
                  className="gallery-lightbox-close"
                  onClick={closeRepairModal}
                >
                  CLOSE ×
                </button>
              </div>

              <h2 className="journal-reader-title">REPAIR · MENDING &amp; FIXES</h2>

              {repairRef ? (
                <div className="services-enquiry-done" role="status">
                  <p className="services-enquiry-done-title">
                    ENQUIRY RECEIVED · {repairRef}
                  </p>
                  <p>
                    Thank you, {repairName}. We have received your repair
                    enquiry
                    {repairPhotos.length > 0
                      ? ` with ${repairPhotos.length} ${repairPhotos.length === 1 ? 'photo' : 'photos'}`
                      : ''}
                    . Our team will review the garment and share the estimated
                    cost on {repairEmail} / {repairMobile}.
                  </p>
                </div>
              ) : (
                <form
                  className="services-enquiry-form"
                  onSubmit={handleRepairSubmit}
                >
                  <div className="giftcard-field">
                    <label
                      htmlFor="repair-name"
                      className="giftcard-field-label"
                    >
                      FULL NAME *
                    </label>
                    <input
                      id="repair-name"
                      type="text"
                      required
                      className="giftcard-underline-input"
                      value={repairName}
                      onChange={(e) => setRepairName(e.target.value)}
                    />
                  </div>

                  <div className="services-modal-row">
                    <div className="giftcard-field">
                      <label
                        htmlFor="repair-email"
                        className="giftcard-field-label"
                      >
                        EMAIL ADDRESS *
                      </label>
                      <input
                        id="repair-email"
                        type="email"
                        required
                        className="giftcard-underline-input"
                        value={repairEmail}
                        onChange={(e) => setRepairEmail(e.target.value)}
                      />
                    </div>

                    <div className="giftcard-field">
                      <label
                        htmlFor="repair-mobile"
                        className="giftcard-field-label"
                      >
                        MOBILE NUMBER *
                      </label>
                      <input
                        id="repair-mobile"
                        type="tel"
                        required
                        placeholder="+91"
                        className="giftcard-underline-input"
                        value={repairMobile}
                        onChange={(e) => setRepairMobile(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="giftcard-field">
                    <label
                      htmlFor="repair-photos"
                      className="giftcard-field-label"
                    >
                      UPLOAD GARMENT PHOTOS (MULTIPLE ALLOWED)
                    </label>
                    <input
                      id="repair-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      className="giftcard-underline-input"
                      style={{ paddingTop: '8px', paddingBottom: '8px' }}
                      onChange={handlePhotoSelect}
                    />
                    {repairPhotos.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '10px',
                          marginTop: '10px',
                        }}
                      >
                        {repairPhotos.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              position: 'relative',
                              width: '72px',
                              height: '72px',
                              border: '1px solid rgba(0,0,0,0.2)',
                            }}
                          >
                            <img
                              src={item.previewUrl}
                              alt="Uploaded garment preview"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                              }}
                            />
                            <button
                              type="button"
                              aria-label="Remove photo"
                              onClick={() => handleRemovePhoto(item.id)}
                              style={{
                                position: 'absolute',
                                top: '-6px',
                                right: '-6px',
                                width: '20px',
                                height: '20px',
                                background: '#000',
                                color: '#fff',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '12px',
                                lineHeight: '20px',
                                padding: 0,
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="giftcard-field">
                    <label
                      htmlFor="repair-comment"
                      className="giftcard-field-label"
                    >
                      COMMENT / DAMAGE DETAILS
                    </label>
                    <textarea
                      id="repair-comment"
                      rows={3}
                      className="giftcard-underline-textarea"
                      placeholder="Describe the repair or damage..."
                      value={repairComment}
                      onChange={(e) => setRepairComment(e.target.value)}
                    />
                  </div>

                  {repairError && (
                    <p className="register-tax-note" role="alert">
                      {repairError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="giftcard-add-btn"
                    disabled={repairSubmitting}
                  >
                    {repairSubmitting ? 'UPLOADING & SUBMITTING...' : 'SUBMIT ENQUIRY'}
                  </button>
                </form>
              )}
            </article>
          </div>,
          document.body,
        )}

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
