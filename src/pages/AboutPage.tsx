import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

export function AboutPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="about-page" ref={pageRef}>
      {/* Section 1: Minimalist Editorial Opening Canvas */}
      <section
        className="about-opening-canvas"
        aria-label="A Lil Bit Of Us introduction"
      >
        <div className="about-opening-top">
          <h1 className="about-title" data-reveal>
            <span className="about-title-thin">A LIL</span>
            <span className="about-title-light">BIT OF US!</span>
          </h1>

          <div
            className="about-meta"
            data-reveal
            style={{ '--reveal-delay': '90ms' } as CSSProperties}
          >
            <span className="about-meta-light">LOTUS VEDA</span>
            <span>
              <span className="about-meta-medium">memories</span>
              <span className="about-meta-light"> | Behind the scenes</span>
            </span>
          </div>
        </div>

        <div
          className="about-opening-subcaption"
          data-reveal
          style={{ '--reveal-delay': '140ms' } as CSSProperties}
        >
          <p>Things we think about</p>
          <p>Picture book</p>
          <p>Sharing some moments of work.joy.and more joys</p>
        </div>
      </section>

      {/* Section 2: Seamless Edge-to-Edge Editorial Photo Journal */}
      <section
        className="about-journal-section"
        aria-label="Lotus Veda picture book"
      >
        {/* Block A: Top Asymmetric 2-Column Bento (45% / 55%) */}
        <div className="journal-bento-top">
          {/* Left Column: 2 Stacked 3:4 Vertical Photos */}
          <div className="journal-col-left">
            <figure
              className="journal-tile journal-tile--left-1 norlha-hover-card"
              tabIndex={0}
              data-reveal
            >
              <img
                src="/assets/about/journal-01.jpg"
                alt="Indigo dyed cotton fabric drying on concrete terrace in Bhuj"
                className="journal-img"
                loading="eager"
              />
              <figcaption className="norlha-hover-overlay">
                <p className="norlha-hover-top">02.01.26 · Bhuj</p>
                <p className="norlha-hover-bottom">
                  Work on yourself.
                  <br />
                  Be a little better than yesterday.
                </p>
              </figcaption>
            </figure>

            <figure
              className="journal-tile journal-tile--left-2 norlha-hover-card"
              tabIndex={0}
              data-reveal
            >
              <img
                src="/assets/about/journal-02.jpg"
                alt="Lotus Veda team walking down a sunlit lane in Bhuj"
                className="journal-img"
                loading="lazy"
              />
              <figcaption className="norlha-hover-overlay">
                <p className="norlha-hover-top">Bhuj</p>
                <p className="norlha-hover-bottom">
                  Walking together through sunlit lanes between studio visits.
                </p>
              </figcaption>
            </figure>
          </div>

          {/* Right Column: 3 Stacked Rows */}
          <div className="journal-col-right">
            <figure
              className="journal-tile journal-tile--right-1 norlha-hover-card"
              tabIndex={0}
              data-reveal
            >
              <img
                src="/assets/about/journal-03.jpg"
                alt="Cream speckled handwoven fabric beside indigo cotton on studio floor"
                className="journal-img"
                loading="eager"
              />
              <figcaption className="norlha-hover-overlay">
                <p className="norlha-hover-top">02.01.26 · Bhuj</p>
                <p className="norlha-hover-bottom">Coexist and freedom.</p>
              </figcaption>
            </figure>

            <figure
              className="journal-tile journal-tile--right-2 norlha-hover-card"
              tabIndex={0}
              data-reveal
            >
              <img
                src="/assets/about/journal-04.jpg"
                alt="Pastel sunrise reflecting over Rann of Kutch salt flats"
                className="journal-img"
                loading="lazy"
              />
              <span className="journal-numeral" aria-hidden="true">
                02
              </span>
              <figcaption className="norlha-hover-overlay">
                <p className="norlha-hover-top">Rann of Kutch</p>
                <p className="norlha-hover-bottom">
                  Quiet horizons and soft morning light across the salt flats.
                </p>
              </figcaption>
            </figure>

            <div className="journal-subrow">
              <figure
                className="journal-tile journal-tile--sub-1 norlha-hover-card"
                tabIndex={0}
                data-reveal
              >
                <img
                  src="/assets/about/journal-05.jpg"
                  alt="Pale blue checkered handloom fabric over lime-washed jali wall"
                  className="journal-img"
                  loading="lazy"
                />
                <figcaption className="norlha-hover-overlay">
                  <p className="norlha-hover-top">Handloom</p>
                  <p className="norlha-hover-bottom">
                    Natural checks draped against lime-washed stone.
                  </p>
                </figcaption>
              </figure>

              <figure
                className="journal-tile journal-tile--sub-2 norlha-hover-card"
                tabIndex={0}
                data-reveal
              >
                <img
                  src="/assets/about/journal-06.jpg"
                  alt="Hands holding twisted natural yarn skeins over indigo textile"
                  className="journal-img"
                  loading="lazy"
                />
                <span className="journal-numeral" aria-hidden="true">
                  02
                </span>
                <figcaption className="norlha-hover-overlay">
                  <p className="norlha-hover-top">Raw Yarn</p>
                  <p className="norlha-hover-bottom">
                    Hand-spun natural fibres paired with deep indigo.
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* Block B: Full-Width Studio Block-Printing Shelves Banner */}
        <figure
          className="journal-tile journal-tile--banner norlha-hover-card"
          tabIndex={0}
          data-reveal
        >
          <img
            src="/assets/about/journal-07.jpg"
            alt="Hand-carved wooden printing blocks arranged on indigo-stained shelves"
            className="journal-img"
            loading="lazy"
          />
          <figcaption className="norlha-hover-overlay">
            <p className="norlha-hover-top">Block Print Archive</p>
            <p className="norlha-hover-bottom">
              Hand-carved wooden blocks resting across indigo-stained shelves.
            </p>
          </figcaption>
        </figure>

        {/* Block C: Bottom Asymmetric 2-Column Split (38% / 62%) */}
        <div className="journal-bento-bottom">
          <figure
            className="journal-tile journal-tile--bottom-1 norlha-hover-card"
            tabIndex={0}
            data-reveal
          >
            <img
              src="/assets/about/journal-08.jpg"
              alt="Natural dye buckets and archival boxes on studio shelves"
              className="journal-img"
              loading="lazy"
            />
            <figcaption className="norlha-hover-overlay">
              <p className="norlha-hover-top">Dye House</p>
              <p className="norlha-hover-bottom">
                Natural pigments and archival dye recipes in the workshop.
              </p>
            </figcaption>
          </figure>

          <figure
            className="journal-tile journal-tile--bottom-2 norlha-hover-card"
            tabIndex={0}
            data-reveal
          >
            <img
              src="/assets/about/journal-09.jpg"
              alt="Hand-painted crimson floral botanical textile artwork"
              className="journal-img"
              loading="lazy"
            />
            <figcaption className="norlha-hover-overlay">
              <p className="norlha-hover-top">Artwork · N-185</p>
              <p className="norlha-hover-bottom">
                Hand-painted botanical motif studies before carving into wood.
              </p>
            </figcaption>
          </figure>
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
