import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import {
  PEOPLE_MAIN_ROWS,
  PEOPLE_ROW_ONE,
  PEOPLE_ROW_THREE,
  PEOPLE_ROW_TWO,
  type TeamMember,
} from '../data/people'
import { fetchPeople } from '../lib/db'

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
  return (
    <article
      className={`people-card${hasMeta ? ' people-card--named' : ''}`}
      tabIndex={hasMeta ? 0 : undefined}
      data-reveal={eager ? undefined : ''}
      style={
        eager
          ? undefined
          : ({ '--reveal-delay': `${delayMs}ms` } as CSSProperties)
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
  const [rowOne, setRowOne] = useState<TeamMember[]>(PEOPLE_ROW_ONE)
  const [rowTwo, setRowTwo] = useState<TeamMember[]>(PEOPLE_ROW_TWO)
  const [rowThree, setRowThree] = useState<TeamMember[]>(PEOPLE_ROW_THREE)
  const [mainRows, setMainRows] = useState<TeamMember[]>(PEOPLE_MAIN_ROWS)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchPeople().then((rows) => {
      if (!rows) return
      const visible = rows.filter((r) => r.is_visible)
      if (visible.length === 0) return
      const toMember = (r: (typeof visible)[number]): TeamMember => ({
        id: r.id,
        image: r.image_url,
        name: r.name || undefined,
        occupation: r.occupation || undefined,
      })
      setRowOne(visible.filter((r) => r.row_group === 'row_1').map(toMember))
      setRowTwo(visible.filter((r) => r.row_group === 'row_2').map(toMember))
      setRowThree(visible.filter((r) => r.row_group === 'row_3').map(toMember))
      setMainRows(visible.filter((r) => r.row_group === 'main').map(toMember))
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="people-page" ref={pageRef}>
      {/* Section 1: PEOPLE Title Banner (with bottom hairline divider per Readymag /7/) */}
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

      {/* Section 3: Exact Readymag 17-Row 5-Column Portrait Grid (80 Portraits) */}
      <section className="people-grid-section" aria-label="Lotus Veda team">
        {/* Row 1: 2 Leadership portraits + 3 empty slots */}
        <div className="people-grid-row people-grid-row--five">
          {rowOne.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
              eager
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
          <div className="people-grid-spacer" aria-hidden="true" />
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Row 2: 4 Core Lead portraits + 1 empty slot */}
        <div className="people-grid-row people-grid-row--five">
          {rowTwo.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
              eager
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Row 3: 4 portraits + 1 empty slot */}
        <div className="people-grid-row people-grid-row--five">
          {rowThree.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={index * 45}
            />
          ))}
          <div className="people-grid-spacer" aria-hidden="true" />
        </div>

        {/* Rows 4–17: 14 full 5-card rows (70 portraits) */}
        <div className="people-grid-row people-grid-row--five">
          {mainRows.map((member, index) => (
            <PersonCard
              key={member.id}
              member={member}
              delayMs={(index % 5) * 35}
            />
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
