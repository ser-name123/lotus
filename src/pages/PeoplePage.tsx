import { useEffect, useState, type CSSProperties } from 'react'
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

function PersonCard({
  member,
  delayMs,
}: {
  member: TeamMember
  delayMs: number
}) {
  return (
    <article
      className="people-card norlha-hover-card"
      tabIndex={0}
      data-reveal
      style={{ '--reveal-delay': `${delayMs}ms` } as CSSProperties}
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
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
            className="essay-frame essay-frame--wide norlha-hover-card"
            tabIndex={0}
            data-reveal="curtain"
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
              className="essay-frame norlha-hover-card"
              tabIndex={0}
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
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
            className="essay-frame essay-mosaic-feature norlha-hover-card"
            tabIndex={0}
            data-reveal="curtain"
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
                className="essay-frame essay-mosaic-tile norlha-hover-card"
                tabIndex={0}
                data-reveal
                style={
                  { '--reveal-delay': `${(index % 4) * 50}ms` } as CSSProperties
                }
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
            className="essay-frame essay-frame--wide norlha-hover-card"
            tabIndex={0}
            data-reveal="curtain"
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
              className="essay-frame norlha-hover-card"
              tabIndex={0}
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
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
          className="essay-frame essay-frame--wide norlha-hover-card"
          tabIndex={0}
          data-reveal="curtain"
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
