import type { CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

interface ComingSoonPageProps {
  titleLight: string
  titleThin: string
  subtitle: string
  subtitleExtra?: string
  description: string
}

export function ComingSoonPage({
  titleLight,
  titleThin,
  subtitle,
  subtitleExtra,
  description,
}: ComingSoonPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()

  return (
    <main className="coming-soon-page" ref={pageRef}>
      <section className="store-banner" aria-label={`${titleLight} ${titleThin}`}>
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">{titleLight} </span>
            <span className="store-title-thin">{titleThin}</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">{subtitle}</span>
          {subtitleExtra && (
            <span className="store-meta-light">{subtitleExtra}</span>
          )}
        </div>
      </section>

      <section className="coming-soon-body" data-reveal>
        <p className="coming-soon-label">COMING SOON</p>
        <p className="coming-soon-copy" style={{ whiteSpace: 'pre-line' }}>
          {description}
        </p>
      </section>
    </main>
  )
}
