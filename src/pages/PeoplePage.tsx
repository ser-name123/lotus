import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import {
  PEOPLE_LAST_ROW,
  PEOPLE_MAIN_ROWS,
  PEOPLE_ROW_ONE,
  PEOPLE_ROW_TWO,
  type TeamMember,
} from '../data/people'

function PersonCard({
  member,
  delayMs,
  eager = false,
}: {
  member: TeamMember
  delayMs: number
  eager?: boolean
}) {
  const hasMeta = Boolean(member.name || member.occupation)
  const isChetan = member.id === 'p-01'
  return (
    <article
      className={`people-card${hasMeta ? ' people-card--named' : ''}`}
      tabIndex={hasMeta ? 0 : undefined}
      data-reveal={eager ? undefined : ''}
      style={
        eager ? undefined : ({ '--reveal-delay': `${delayMs}ms` } as CSSProperties)
      }
      aria-label={
        hasMeta
          ? `${member.name} — ${member.occupation}`
          : 'Lotus Veda community member'
      }
    >
      <img
        src={member.image}
        alt={
          hasMeta
            ? `${member.name} — ${member.occupation}`
            : 'Lotus Veda community member'
        }
        className="people-card-img"
        style={isChetan ? { objectPosition: '50% 68%' } : undefined}
        loading={eager ? 'eager' : 'lazy'}
      />
      {hasMeta && (
        <div className="people-hover-overlay" aria-hidden="true">
          <p className="people-hover-name">{member.name}</p>
          <p className="people-hover-role">{member.occupation}</p>
        </div>
      )}
    </article>
  )
}

export function PeoplePage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="people-page" ref={pageRef}>
      {/* Section 1: PEOPLE Title Banner (No bottom divider, matching Readymag /7/) */}
      <section className="store-banner people-banner" aria-label="People header">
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
          <span className="store-meta-light">Team | Community | Dreamers</span>
        </div>
      </section>

      {/* Section 2: Intro Copy with Hand-Drawn Heart */}
      <section className="people-intro-section" data-reveal>
        <p className="people-intro-line">
          Its all about the lovely people who bring lotus veda together.
        </p>
        <p className="people-intro-line people-intro-gratitude">
          <span>Forever grateful.</span>
          <img
            src="/assets/people/heart.png"
            alt=""
            aria-hidden="true"
            className="people-heart-icon"
          />
        </p>
      </section>

      {/* Section 3: Exact Readymag 5-Column Portrait Grid (77 Portraits, 2px Gaps) */}
      <section className="people-grid-section" aria-label="Lotus Veda team">
        {/* Row 1: 4 portraits + empty 5th slot */}
        <div className="people-grid-row people-grid-row--five">
          {PEOPLE_ROW_ONE.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
              eager
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Row 2: 4 portraits + empty 5th slot */}
        <div className="people-grid-row people-grid-row--five">
          {PEOPLE_ROW_TWO.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Rows 3–15: 5 portraits per row */}
        <div className="people-grid-row people-grid-row--five">
          {PEOPLE_MAIN_ROWS.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={(index % 5) * 35}
            />
          ))}
        </div>

        {/* Row 16: 4 portraits + empty 5th slot */}
        <div className="people-grid-row people-grid-row--five">
          {PEOPLE_LAST_ROW.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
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
