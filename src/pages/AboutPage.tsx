import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchAboutGallery, type DbAboutPhoto } from '../lib/db'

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

  const getCaption = (indexOneBased: number) => {
    const match = dbPhotos[indexOneBased - 1]
    return {
      top: match?.caption_top || '',
      body: match?.caption_body || '',
    }
  }

  const extraPhotos = dbPhotos.length > 38 ? dbPhotos.slice(38) : []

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

      {/* Section 2: Full-Bleed 38-Image Editorial Photo Journal (Exact Readymag /5/ Layout) */}
      <section
        className="about-journal-section"
        aria-label="Lotus Veda picture book"
      >
        {/* Block 1: Top Asymmetric 2-Column Bento (6 images) */}
        <div className="journal-bento-top">
          <div className="journal-col-left">
            <figure
              className="journal-tile journal-tile--left-1"
              data-reveal
            >
              <img
                src={getPhotoSrc(1)}
                alt="Lotus Veda journal moment 1"
                className="journal-img"
                loading="eager"
              />
              <figcaption className="journal-caption journal-caption--mid">
                <p>{getCaption(1).top || '02.01.26'}</p>
                {getCaption(1).body ? (
                  <p className="journal-caption-gap" style={{ whiteSpace: 'pre-line' }}>
                    {getCaption(1).body}
                  </p>
                ) : (
                  <>
                    <p className="journal-caption-gap">
                      Work on yourself.
                      <br />
                      Be a little better than yesterday.
                    </p>
                    <p className="journal-caption-gap">Bhuj</p>
                  </>
                )}
              </figcaption>
            </figure>

            <figure
              className="journal-tile journal-tile--left-2"
              data-reveal
            >
              <img
                src={getPhotoSrc(4)}
                alt="Lotus Veda journal moment 4"
                className="journal-img"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="journal-col-right">
            <figure
              className="journal-tile journal-tile--right-1"
              data-reveal
            >
              <img
                src={getPhotoSrc(2)}
                alt="Lotus Veda journal moment 2"
                className="journal-img"
                loading="eager"
              />
              <figcaption className="journal-caption journal-caption--bottom">
                <p>{getCaption(2).top || '02.01.26'}</p>
                {getCaption(2).body ? (
                  <p style={{ whiteSpace: 'pre-line' }}>{getCaption(2).body}</p>
                ) : (
                  <>
                    <p>Coexist and freedom</p>
                    <p className="journal-caption-gap">Bhuj</p>
                  </>
                )}
              </figcaption>
            </figure>

            <figure className="journal-tile journal-tile--right-2" data-reveal>
              <img
                src="/assets/about/journal-03.jpg"
                alt="Lotus Veda journal moment 3"
                className="journal-img"
                loading="lazy"
              />
            </figure>

            <div className="journal-subrow">
              <figure className="journal-tile journal-tile--sub-1" data-reveal>
                <img
                  src="/assets/about/journal-05.jpg"
                  alt="Lotus Veda journal moment 5"
                  className="journal-img"
                  loading="lazy"
                />
              </figure>

              <figure className="journal-tile journal-tile--sub-2" data-reveal>
                <img
                  src="/assets/about/journal-06.jpg"
                  alt="Lotus Veda journal moment 6"
                  className="journal-img"
                  loading="lazy"
                />
                <span className="journal-numeral" aria-hidden="true">
                  02
                </span>
              </figure>
            </div>
          </div>
        </div>

        {/* Block 2: Full-Width Banner (#7) */}
        <figure className="journal-tile journal-tile--banner" data-reveal>
          <img
            src="/assets/about/journal-07.jpg"
            alt="Lotus Veda journal moment 7"
            className="journal-img"
            loading="lazy"
          />
        </figure>

        {/* Block 3: 2-Col Split — 2 Stacked Left (#8, #10) + 1 Tall Right (#9) */}
        <div className="journal-split-3">
          <div className="journal-split-3-left">
            <figure className="journal-tile journal-tile--s3-top" data-reveal>
              <img
                src="/assets/about/journal-08.jpg"
                alt="Lotus Veda journal moment 8"
                className="journal-img"
                loading="lazy"
              />
            </figure>
            <figure className="journal-tile journal-tile--s3-bot" data-reveal>
              <img
                src="/assets/about/journal-10.jpg"
                alt="Lotus Veda journal moment 10"
                className="journal-img"
                loading="lazy"
              />
            </figure>
          </div>
          <figure className="journal-tile journal-tile--s3-right" data-reveal>
            <img
              src="/assets/about/journal-09.jpg"
              alt="Lotus Veda journal moment 9"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Block 4: 3-Col Equal-Height Row (#11, #12, #13) */}
        <div className="journal-row-3-weighted">
          <figure className="journal-tile journal-tile--r4" data-reveal>
            <img
              src="/assets/about/journal-11.jpg"
              alt="Lotus Veda journal moment 11"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--r4" data-reveal>
            <img
              src="/assets/about/journal-12.jpg"
              alt="Lotus Veda journal moment 12"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--r4" data-reveal>
            <img
              src="/assets/about/journal-13.jpg"
              alt="Lotus Veda journal moment 13"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Block 5: Staggered 2-Col + 3-Col Block (#14–#21) */}
        <div className="journal-row-5a">
          <div className="journal-row-5a-left">
            <figure className="journal-tile journal-tile--s5-tall" data-reveal>
              <img
                src="/assets/about/journal-14.jpg"
                alt="Lotus Veda journal moment 14"
                className="journal-img"
                loading="lazy"
              />
            </figure>
            <figure className="journal-tile journal-tile--s5-wide" data-reveal>
              <img
                src="/assets/about/journal-18.jpg"
                alt="Lotus Veda journal moment 18"
                className="journal-img"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="journal-row-5a-right">
            <figure className="journal-tile journal-tile--s5-rt1" data-reveal>
              <img
                src="/assets/about/journal-15.jpg"
                alt="Lotus Veda journal moment 15"
                className="journal-img"
                loading="lazy"
              />
            </figure>
            <div className="journal-row-5a-rsub">
              <figure className="journal-tile journal-tile--fill" data-reveal>
                <img
                  src="/assets/about/journal-16.jpg"
                  alt="Lotus Veda journal moment 16"
                  className="journal-img"
                  loading="lazy"
                />
              </figure>
              <figure className="journal-tile journal-tile--fill" data-reveal>
                <img
                  src="/assets/about/journal-17.jpg"
                  alt="Lotus Veda journal moment 17"
                  className="journal-img"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>

        <div className="journal-row-5b">
          <figure className="journal-tile journal-tile--s5b" data-reveal>
            <img
              src="/assets/about/journal-19.jpg"
              alt="Lotus Veda journal moment 19"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--s5b" data-reveal>
            <img
              src="/assets/about/journal-20.jpg"
              alt="Lotus Veda journal moment 20"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--s5b" data-reveal>
            <img
              src="/assets/about/journal-21.jpg"
              alt="Lotus Veda journal moment 21"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Block 6: Full-Width Banner (#22) */}
        <figure className="journal-tile journal-tile--banner-43" data-reveal>
          <img
            src="/assets/about/journal-22.jpg"
            alt="Lotus Veda journal moment 22"
            className="journal-img"
            loading="lazy"
          />
        </figure>

        {/* Block 7: 3-Col Editorial Mosaic (#23–#28) */}
        <div className="journal-mosaic-7">
          <div className="journal-mosaic-7-left">
            <div className="journal-mosaic-7-top">
              <figure className="journal-tile journal-tile--fill" data-reveal>
                <img
                  src="/assets/about/journal-23.jpg"
                  alt="Lotus Veda journal moment 23"
                  className="journal-img"
                  loading="lazy"
                />
              </figure>
              <div className="journal-mosaic-7-mid">
                <figure className="journal-tile journal-tile--fill" data-reveal>
                  <img
                    src="/assets/about/journal-24.jpg"
                    alt="Lotus Veda journal moment 24"
                    className="journal-img"
                    loading="lazy"
                  />
                </figure>
                <figure className="journal-tile journal-tile--fill" data-reveal>
                  <img
                    src="/assets/about/journal-26.jpg"
                    alt="Lotus Veda journal moment 26"
                    className="journal-img"
                    loading="lazy"
                  />
                </figure>
              </div>
            </div>
            <figure className="journal-tile journal-tile--m7-wide" data-reveal>
              <img
                src="/assets/about/journal-28.jpg"
                alt="Lotus Veda journal moment 28"
                className="journal-img"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="journal-mosaic-7-right">
            <figure className="journal-tile journal-tile--m7-r1" data-reveal>
              <img
                src="/assets/about/journal-25.jpg"
                alt="Lotus Veda journal moment 25"
                className="journal-img"
                loading="lazy"
              />
            </figure>
            <figure className="journal-tile journal-tile--m7-r2" data-reveal>
              <img
                src="/assets/about/journal-27.jpg"
                alt="Lotus Veda journal moment 27"
                className="journal-img"
                loading="lazy"
              />
            </figure>
          </div>
        </div>

        {/* Block 8: 2-Col Equal Tall Portraits (#29, #30) */}
        <div className="journal-row-2-tall">
          <figure className="journal-tile journal-tile--portrait" data-reveal>
            <img
              src="/assets/about/journal-29.jpg"
              alt="Lotus Veda journal moment 29"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--portrait" data-reveal>
            <img
              src="/assets/about/journal-30.jpg"
              alt="Lotus Veda journal moment 30"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Block 9: 4-Col Equal Portrait Row (#31, #32, #33, #34) */}
        <div className="journal-row-4">
          {[31, 32, 33, 34].map((n) => (
            <figure
              key={n}
              className="journal-tile journal-tile--portrait"
              data-reveal
            >
              <img
                src={`/assets/about/journal-${n}.jpg`}
                alt={`Lotus Veda journal moment ${n}`}
                className="journal-img"
                loading="lazy"
              />
            </figure>
          ))}
        </div>

        {/* Block 10: 2-Col Equal Landscape Row (#35, #36) */}
        <div className="journal-row-2-land">
          <figure className="journal-tile journal-tile--land" data-reveal>
            <img
              src="/assets/about/journal-35.jpg"
              alt="Lotus Veda journal moment 35"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--land" data-reveal>
            <img
              src="/assets/about/journal-36.jpg"
              alt="Lotus Veda journal moment 36"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Block 11: Bottom 2-Photo Row (#37, #38) */}
        <div className="journal-row-11">
          <figure className="journal-tile journal-tile--b11-1" data-reveal>
            <img
              src="/assets/about/journal-37.jpg"
              alt="Lotus Veda journal moment 37"
              className="journal-img"
              loading="lazy"
            />
          </figure>
          <figure className="journal-tile journal-tile--b11-2" data-reveal>
            <img
              src={getPhotoSrc(38)}
              alt="Lotus Veda journal moment 38"
              className="journal-img"
              loading="lazy"
            />
          </figure>
        </div>

        {/* Dynamically added photos beyond #38 from Admin */}
        {extraPhotos.length > 0 && (
          <div className="journal-row-4">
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
