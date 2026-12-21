import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'

interface JournalEntry {
  number: string
  title: string
  category: string
  date: string
  excerptLines: string[]
  fullText: string[]
}

const TOPIC_ROWS = [
  ['How to get better?', 'Everyday', 'RESEARCH', 'Things in between'],
  ['Questions', 'MUSIC', 'Stories', 'Learning'],
]

const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    number: '01',
    title: 'BHUJ',
    category: 'Stories',
    date: '02.01.26',
    excerptLines: [
      'Bring your Lotus Veda piece back to us, anytime',
      'Mending, re-stitching, small fixes',
      'A fresh finish, with a little added value',
      'Choose your package: ask the store team',
    ],
    fullText: [
      'In the quiet mornings of Bhuj, indigo vats wake up before the lanes do. Cloth dries across sunlit terraces, carrying the rhythm of hands that have spun, dyed, and woven for generations.',
      'Bring your Lotus Veda piece back to us, anytime — for mending, re-stitching, small fixes, or a fresh finish with a little added value. Every garment holds memory, and care is how we keep its story moving forward.',
      'Ask our Jaipur store team about our care and repair packages whenever you visit.',
    ],
  },
  {
    number: '02',
    title: 'BHUJ',
    category: 'Everyday',
    date: '02.01.26',
    excerptLines: [
      'Bring your Lotus Veda piece back to us, anytime',
      'Mending, re-stitching, small fixes',
      'A fresh finish, with a little added value',
      'Choose your package: ask the store team',
    ],
    fullText: [
      'Work on yourself. Be a little better than yesterday. Between dye baths and courtyard conversations, we are reminded that slowness is not the absence of progress — it is the shape of care.',
      'Bring your Lotus Veda piece back to us, anytime — for mending, re-stitching, small fixes, or a fresh finish with a little added value.',
      'Choose your package with our store team at Lotus Veda, Jaipur.',
    ],
  },
  {
    number: '03',
    title: 'BHUJ',
    category: 'RESEARCH',
    date: '02.01.26',
    excerptLines: [
      'Bring your Lotus Veda piece back to us, anytime',
      'Mending, re-stitching, small fixes',
      'A fresh finish, with a little added value',
      'Choose your package: ask the store team',
    ],
    fullText: [
      'Coexist and freedom — notes from our field journal across Kutch and Rajasthan, documenting natural dyes, handloom textures, and the people who keep living crafts alive.',
      'Bring your Lotus Veda piece back to us, anytime — for mending, re-stitching, small fixes, or a fresh finish with a little added value.',
      'Choose your package: ask the store team.',
    ],
  },
]

export function DaydreamingPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null)

  useEffect(() => {
    if (!activeEntry) {
      document.body.style.overflow = ''
      return
    }

    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEntry(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeEntry])

  return (
    <main className="daydreaming-page" ref={pageRef}>
      {/* Section 1: DAYDREAMING EVERYDAY Title Banner */}
      <section className="store-banner" aria-label="Daydreaming header">
        <div className="store-title-group" data-reveal>
          <h1 className="daydreaming-title">
            <span className="daydreaming-title-line">
              <span className="store-title-thin">DAY</span>
              <span className="store-title-light">DREAMING</span>
            </span>
            <span className="daydreaming-title-line store-title-thin">
              EVERYDAY
            </span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="Journal subtitle"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-regular">journal | conversations</span>
        </div>
      </section>

      {/* Section 2: Editorial Topic Strip */}
      <section className="daydreaming-topics-section" data-reveal>
        {TOPIC_ROWS.map((row, rowIdx) => (
          <p key={rowIdx} className="daydreaming-topic-row">
            {row.map((topic, idx) => (
              <span key={topic} className="daydreaming-topic-item">
                {idx > 0 && (
                  <span className="daydreaming-topic-sep" aria-hidden="true">
                    |
                  </span>
                )}
                <span>{topic}</span>
              </span>
            ))}
          </p>
        ))}
      </section>

      {/* Section 3: 3-Column Architectural Journal Grid */}
      <section className="daydreaming-grid-section" aria-label="Journal entries">
        <div className="daydreaming-grid">
          {JOURNAL_ENTRIES.map((entry, index) => (
            <article
              key={entry.number}
              className="daydreaming-card"
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
            >
              <div className="daydreaming-card-body">
                <span className="daydreaming-card-num">{entry.number}</span>
                <h2 className="daydreaming-card-title">{entry.title}</h2>
                <div className="daydreaming-card-excerpt">
                  {entry.excerptLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>

              <div className="daydreaming-card-footer">
                <button
                  type="button"
                  className="daydreaming-read-btn"
                  data-text="click here to read"
                  onClick={() => setActiveEntry(entry)}
                >
                  click here to read
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Minimalist Journal Reader Modal */}
      {activeEntry &&
        createPortal(
          <div
            className="journal-reader-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeEntry.number} ${activeEntry.title}`}
            onClick={() => setActiveEntry(null)}
          >
            <article
              className="journal-reader-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="journal-reader-top">
                <span className="journal-reader-meta">
                  {activeEntry.number} · {activeEntry.category} ·{' '}
                  {activeEntry.date}
                </span>
                <button
                  type="button"
                  className="gallery-lightbox-close"
                  onClick={() => setActiveEntry(null)}
                >
                  CLOSE ×
                </button>
              </div>

              <h2 className="journal-reader-title">{activeEntry.title}</h2>

              <div className="journal-reader-copy">
                {activeEntry.fullText.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </article>
          </div>,
          document.body,
        )}
    </main>
  )
}
