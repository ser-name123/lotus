import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

const TOPIC_ROWS = [
  ['How to get better?', 'Everyday', 'RESEARCH', 'Things in between'],
  ['Questions', 'MUSIC', 'Stories', 'Learning'],
]

interface DaydreamingPageProps {
  onNavigate: (path: string) => void
}

export function DaydreamingPage({ onNavigate }: DaydreamingPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()

  const handleOpenArticle = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/conversations/website')
  }

  return (
    <main className="daydreaming-page" ref={pageRef}>
      {/* Section 1: CONVERSATIONS Title Banner */}
      <section className="store-banner" aria-label="Conversations header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">CONVERSATIONS</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="Journal subtitle"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-regular">
            journal | Stories | Documentation
          </span>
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

      {/* Section 3: Architectural Journal Grid (Aligned with EVENTS / CONVERSATIONS) */}
      <section className="daydreaming-grid-section" aria-label="Journal entries">
        <div className="daydreaming-grid">
          <div className="daydreaming-gutter" aria-hidden="true" />

          <article className="daydreaming-card" data-reveal>
            <div className="daydreaming-card-body">
              <span className="daydreaming-card-num">01</span>
              <h2 className="daydreaming-card-title">WEBSITE</h2>
              <div className="daydreaming-card-excerpt">
                <p>Finally the website is up!!</p>
              </div>
            </div>

            <div className="daydreaming-card-footer">
              <a
                href="/conversations/website"
                className="click-here-link"
                data-text="CLICK HERE TO READ"
                onClick={handleOpenArticle}
              >
                CLICK HERE TO READ
              </a>
              <span className="daydreaming-card-date">22.12.26</span>
            </div>
          </article>

          <div
            className="daydreaming-card daydreaming-card--empty"
            aria-hidden="true"
          />
          <div
            className="daydreaming-card daydreaming-card--empty"
            aria-hidden="true"
          />
        </div>
      </section>
    </main>
  )
}
