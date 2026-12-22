import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import {
  CRAFT_ESSAY_CLOSING,
  CRAFT_ESSAY_FEATURE,
  CRAFT_ESSAY_MID,
  CRAFT_ESSAY_MOSAIC,
  CRAFT_ESSAY_PAIR_ONE,
  CRAFT_ESSAY_PAIR_TWO,
  CRAFT_ESSAY_TOP,
  TEAM_LEADERSHIP,
  TEAM_MEMBERS,
  TEAM_ROW_TWO,
  type TeamMember,
} from '../data/people'

interface GalleryImage {
  id: string
  src: string
  alt: string
  title?: string
  subtitle?: string
}

function PersonCard({
  member,
  delayMs,
  onOpen,
}: {
  member: TeamMember
  delayMs: number
  onOpen: (id: string) => void
}) {
  return (
    <article
      className="people-card norlha-hover-card"
      tabIndex={0}
      role="button"
      data-reveal
      style={{ '--reveal-delay': `${delayMs}ms` } as CSSProperties}
      onClick={() => onOpen(member.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(member.id)
        }
      }}
      aria-label={`${member.name} — ${member.occupation}`}
    >
      <img
        src={member.image}
        alt={`${member.name} — ${member.occupation}`}
        className="people-card-img"
        loading="lazy"
      />
      <div className="norlha-hover-overlay" aria-hidden="true">
        <p className="norlha-hover-top">{member.name}</p>
        <p className="norlha-hover-bottom">
          {member.tenure
            ? `${member.occupation} at Lotus Veda for ${member.tenure}.`
            : `${member.occupation} at Lotus Veda.`}
        </p>
      </div>
    </article>
  )
}

export function PeoplePage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const activeThumbRef = useRef<HTMLButtonElement>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [showTopBtn, setShowTopBtn] = useState(false)

  const galleryItems = useMemo<GalleryImage[]>(() => {
    const teamPhotos: GalleryImage[] = [
      ...TEAM_LEADERSHIP,
      ...TEAM_ROW_TWO,
      ...TEAM_MEMBERS,
    ].map((m) => ({
      id: m.id,
      src: m.image,
      alt: `${m.name} — ${m.occupation}`,
      title: m.name,
      subtitle: m.tenure ? `${m.occupation} · ${m.tenure}` : m.occupation,
    }))

    const craftPhotos: GalleryImage[] = [
      ...CRAFT_ESSAY_TOP,
      ...CRAFT_ESSAY_PAIR_ONE,
      CRAFT_ESSAY_FEATURE,
      ...CRAFT_ESSAY_MOSAIC,
      ...CRAFT_ESSAY_MID,
      ...CRAFT_ESSAY_PAIR_TWO,
      CRAFT_ESSAY_CLOSING,
    ].map((p) => ({
      id: p.id,
      src: p.src,
      alt: p.alt,
      subtitle: p.alt,
    }))

    return [...teamPhotos, ...craftPhotos]
  }, [])

  const openById = useCallback(
    (id: string) => {
      const idx = galleryItems.findIndex((item) => item.id === id)
      if (idx !== -1) setLightboxIndex(idx)
    },
    [galleryItems],
  )

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + galleryItems.length) % galleryItems.length,
    )
  }, [galleryItems.length])

  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % galleryItems.length,
    )
  }, [galleryItems.length])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = ''
      return
    }

    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      else if (e.key === 'ArrowLeft') showPrev()
      else if (e.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxIndex, closeLightbox, showPrev, showNext])

  useEffect(() => {
    if (lightboxIndex !== null && activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    }
  }, [lightboxIndex])

  const activePhoto =
    lightboxIndex !== null ? galleryItems[lightboxIndex] : null

  return (
    <main className="people-page" ref={pageRef}>
      {/* Section 1: PEOPLE Title Banner */}
      <section className="store-banner" aria-label="People header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">PEOPLE</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="People subtitle"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">Team | Community</span>
        </div>
      </section>

      {/* Section 2: Intro Copy with Hand-Drawn Heart */}
      <section className="people-intro-section" data-reveal>
        <p className="people-intro-line">
          It&apos;s all about the lovely people who bring Lotus Veda together.
        </p>
        <p className="people-intro-line people-intro-gratitude">
          <span>Forever grateful</span>
          <img
            src="/assets/people/heart.png"
            alt=""
            aria-hidden="true"
            className="people-heart-icon"
          />
        </p>
      </section>

      {/* Section 3: 4-Column Asymmetric Team Portrait Grid */}
      <section className="people-grid-section" aria-label="Lotus Veda team">
        {/* Row 1: 3 Leadership portraits + empty col 4 */}
        <div className="people-grid-row">
          {TEAM_LEADERSHIP.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 60}
              onOpen={openById}
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Row 2: 3 Team portraits + col 4 craft note */}
        <div className="people-grid-row">
          {TEAM_ROW_TWO.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 60}
              onOpen={openById}
            />
          ))}
          <div className="people-craft-note" data-reveal>
            <p>
              team of tailors, checkers, embroiderers, helpers, managers,
              weavers, printers
            </p>
            <p>more people behind the scenes — who spin, warp, and dye</p>
          </div>
        </div>

        {/* Rows 3+: Remaining team portraits */}
        <div className="people-grid-row">
          {TEAM_MEMBERS.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={(index % 4) * 55}
              onOpen={openById}
            />
          ))}
        </div>
      </section>

      {/* Section 4: Behind-the-Scenes Craft & Community Photo Essay */}
      <section
        className="people-essay-section"
        aria-label="Behind the scenes craft and community"
      >
        {CRAFT_ESSAY_TOP.map((photo) => (
          <figure
            key={photo.id}
            className="essay-frame essay-frame--wide essay-frame--clickable norlha-hover-card"
            tabIndex={0}
            role="button"
            data-reveal="curtain"
            onClick={() => openById(photo.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openById(photo.id)
              }
            }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className="essay-img"
              loading="lazy"
            />
            <figcaption className="norlha-hover-overlay" aria-hidden="true">
              <p className="norlha-hover-top">Lotus Veda Studio</p>
              <p className="norlha-hover-bottom">{photo.alt}</p>
            </figcaption>
          </figure>
        ))}

        <div className="essay-pair">
          {CRAFT_ESSAY_PAIR_ONE.map((photo, index) => (
            <figure
              key={photo.id}
              className="essay-frame essay-frame--clickable norlha-hover-card"
              tabIndex={0}
              role="button"
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
              onClick={() => openById(photo.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openById(photo.id)
                }
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="essay-img"
                loading="lazy"
              />
              <figcaption className="norlha-hover-overlay" aria-hidden="true">
                <p className="norlha-hover-top">Behind the Scenes</p>
                <p className="norlha-hover-bottom">{photo.alt}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="essay-mosaic-split">
          <figure
            className="essay-frame essay-mosaic-feature essay-frame--clickable norlha-hover-card"
            tabIndex={0}
            role="button"
            data-reveal="curtain"
            onClick={() => openById(CRAFT_ESSAY_FEATURE.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openById(CRAFT_ESSAY_FEATURE.id)
              }
            }}
          >
            <img
              src={CRAFT_ESSAY_FEATURE.src}
              alt={CRAFT_ESSAY_FEATURE.alt}
              className="essay-img"
              loading="lazy"
            />
            <figcaption className="norlha-hover-overlay" aria-hidden="true">
              <p className="norlha-hover-top">Natural Indigo</p>
              <p className="norlha-hover-bottom">{CRAFT_ESSAY_FEATURE.alt}</p>
            </figcaption>
          </figure>

          <div className="essay-mosaic-grid">
            {CRAFT_ESSAY_MOSAIC.map((photo, index) => (
              <figure
                key={photo.id}
                className="essay-frame essay-mosaic-tile essay-frame--clickable norlha-hover-card"
                tabIndex={0}
                role="button"
                data-reveal
                style={
                  { '--reveal-delay': `${(index % 4) * 50}ms` } as CSSProperties
                }
                onClick={() => openById(photo.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openById(photo.id)
                  }
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="essay-img"
                  loading="lazy"
                />
                <figcaption className="norlha-hover-overlay" aria-hidden="true">
                  <p className="norlha-hover-top">Craft Detail</p>
                  <p className="norlha-hover-bottom">{photo.alt}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {CRAFT_ESSAY_MID.map((photo) => (
          <figure
            key={photo.id}
            className="essay-frame essay-frame--wide essay-frame--clickable norlha-hover-card"
            tabIndex={0}
            role="button"
            data-reveal="curtain"
            onClick={() => openById(photo.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openById(photo.id)
              }
            }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className="essay-img"
              loading="lazy"
            />
            <figcaption className="norlha-hover-overlay" aria-hidden="true">
              <p className="norlha-hover-top">Community</p>
              <p className="norlha-hover-bottom">{photo.alt}</p>
            </figcaption>
          </figure>
        ))}

        <div className="essay-pair">
          {CRAFT_ESSAY_PAIR_TWO.map((photo, index) => (
            <figure
              key={photo.id}
              className="essay-frame essay-frame--clickable norlha-hover-card"
              tabIndex={0}
              role="button"
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
              onClick={() => openById(photo.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openById(photo.id)
                }
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="essay-img"
                loading="lazy"
              />
              <figcaption className="norlha-hover-overlay" aria-hidden="true">
                <p className="norlha-hover-top">Jaipur Atelier</p>
                <p className="norlha-hover-bottom">{photo.alt}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <figure
          className="essay-frame essay-frame--wide essay-frame--clickable norlha-hover-card"
          tabIndex={0}
          role="button"
          data-reveal="curtain"
          onClick={() => openById(CRAFT_ESSAY_CLOSING.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openById(CRAFT_ESSAY_CLOSING.id)
            }
          }}
        >
          <img
            src={CRAFT_ESSAY_CLOSING.src}
            alt={CRAFT_ESSAY_CLOSING.alt}
            className="essay-img"
            loading="lazy"
          />
          <figcaption className="norlha-hover-overlay" aria-hidden="true">
            <p className="norlha-hover-top">Handmade</p>
            <p className="norlha-hover-bottom">{CRAFT_ESSAY_CLOSING.alt}</p>
          </figcaption>
        </figure>
      </section>

      {/* Gallery Lightbox Modal (portaled to body above header & footer) */}
      {activePhoto &&
        lightboxIndex !== null &&
        createPortal(
          <div
            className="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Image gallery viewer"
            onClick={closeLightbox}
          >
            <div
              className="gallery-lightbox-topbar"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="gallery-lightbox-counter">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(galleryItems.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="gallery-lightbox-close"
                aria-label="Close gallery"
                onClick={closeLightbox}
              >
                CLOSE ×
              </button>
            </div>

            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-nav--prev"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation()
                showPrev()
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              className="gallery-lightbox-stage"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="gallery-lightbox-img"
              />
              {(activePhoto.title || activePhoto.subtitle) && (
                <div className="gallery-lightbox-caption">
                  {activePhoto.title && (
                    <span className="gallery-lightbox-title">
                      {activePhoto.title}
                    </span>
                  )}
                  {activePhoto.title && activePhoto.subtitle && (
                    <span aria-hidden="true"> — </span>
                  )}
                  {activePhoto.subtitle && (
                    <span className="gallery-lightbox-sub">
                      {activePhoto.subtitle}
                    </span>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-nav--next"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation()
                showNext()
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M9 18L15 12L9 6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              className="gallery-lightbox-thumbs"
              onClick={(e) => e.stopPropagation()}
              role="tablist"
              aria-label="Gallery thumbnails"
            >
              {galleryItems.map((item, idx) => {
                const isSelected = idx === lightboxIndex
                return (
                  <button
                    key={item.id}
                    ref={isSelected ? activeThumbRef : null}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`View image ${idx + 1}`}
                    className={`gallery-thumb-btn${
                      isSelected ? ' is-active' : ''
                    }`}
                    onClick={() => setLightboxIndex(idx)}
                  >
                    <img
                      src={item.src}
                      alt=""
                      className="gallery-thumb-img"
                      loading="lazy"
                    />
                  </button>
                )
              })}
            </div>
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
