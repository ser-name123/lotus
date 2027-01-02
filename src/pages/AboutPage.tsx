import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchAboutGallery, type DbAboutPhoto } from '../lib/db'

interface JournalRow {
  type: 'three-portrait' | 'two-landscape'
  indices: number[]
}

// Exact Readymag Page #6 ("A lil more of us") 7-row balanced editorial grid (17 images)
const JOURNAL_ROWS: JournalRow[] = [
  { type: 'three-portrait', indices: [1, 2, 3] },
  { type: 'three-portrait', indices: [4, 5, 6] },
  { type: 'two-landscape', indices: [7, 8] },
  { type: 'three-portrait', indices: [9, 10, 11] },
  { type: 'two-landscape', indices: [12, 13] },
  { type: 'two-landscape', indices: [14, 15] },
  { type: 'two-landscape', indices: [16, 17] },
]

export function AboutPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [dbPhotos, setDbPhotos] = useState<DbAboutPhoto[]>([])
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchAboutGallery().then((rows) => {
      if (rows) setDbPhotos(rows.filter((r) => r.is_visible))
    })
  }, [])

  const getPhotoSrc = (indexOneBased: number) => {
    const match = dbPhotos[indexOneBased - 1]
    if (match?.image_url) return match.image_url
    return `/assets/about/journal-${String(indexOneBased).padStart(2, '0')}.jpg`
  }

  const extraPhotos = dbPhotos.length > 17 ? dbPhotos.slice(17) : []

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="about-page" ref={pageRef}>
      {/* Section 1: Standard Page Title Banner (with full-width bottom border) */}
      <section className="store-banner" aria-label="A Lil Bit Of Us header">
        <div className="store-title-group" data-reveal>
          <h1 className="about-title">
            <span className="about-title-thin">A LIL</span>
            <span className="about-title-light">BIT OF US!</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="about-meta-light">LOTUS VEDA</span>
          <span>
            <span className="about-meta-medium">Memories</span>
            <span className="about-meta-light"> | Behind the scenes</span>
          </span>
        </div>
      </section>

      {/* Editorial Subcaption */}
      <section
        className="about-opening-canvas"
        aria-label="A Lil Bit Of Us introduction"
      >
        <div
          className="about-opening-subcaption"
          data-reveal
          style={{ '--reveal-delay': '140ms' } as CSSProperties}
        >
          <p>Things we think about</p>
          <p>Picture book</p>
          <p>Sharing some moments of work.joy.and more joy</p>
        </div>
      </section>

      {/* Section 2: Updated Clean 7-Row Editorial Photo Journal (Readymag /6/ Layout) */}
      <section
        className="about-journal-section"
        aria-label="Lotus Veda picture book"
      >
        {JOURNAL_ROWS.map((row, rowIndex) => (
          <div
            key={`${row.type}-${rowIndex}`}
            className={
              row.type === 'three-portrait'
                ? 'journal-row-3'
                : 'journal-row-2-land'
            }
          >
            {row.indices.map((n) => (
              <figure
                key={n}
                className={
                  row.type === 'three-portrait'
                    ? 'journal-tile journal-tile--portrait'
                    : 'journal-tile journal-tile--land'
                }
                data-reveal
              >
                <img
                  src={getPhotoSrc(n)}
                  alt={`Lotus Veda journal moment ${n}`}
                  className="journal-img"
                  loading={n <= 3 ? 'eager' : 'lazy'}
                />
              </figure>
            ))}
          </div>
        ))}

        {/* Dynamically added photos beyond #17 from Admin */}
        {extraPhotos.length > 0 && (
          <div className="journal-row-3">
            {extraPhotos.map((photo) => (
              <figure
                key={photo.id}
                className="journal-tile journal-tile--portrait"
                data-reveal
              >
                <img
                  src={photo.image_url}
                  alt={photo.caption_top || 'Lotus Veda journal moment'}
                  className="journal-img"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        )}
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
