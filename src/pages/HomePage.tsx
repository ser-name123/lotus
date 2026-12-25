import { useEffect, useState } from 'react'
import { fetchSiteSettings } from '../lib/db'

const DEFAULT_HERO = '/assets/homepage-hero.jpg'

export function HomePage() {
  const [heroSrc, setHeroSrc] = useState(DEFAULT_HERO)
  const [heroAlt, setHeroAlt] = useState('Lotus Veda editorial portrait')

  useEffect(() => {
    fetchSiteSettings().then((settings) => {
      if (!settings) return
      if (
        settings.hero_image_url &&
        settings.hero_image_url !== '/assets/hero-1.jpg'
      ) {
        setHeroSrc(settings.hero_image_url)
      }
      if (settings.hero_alt) {
        setHeroAlt(settings.hero_alt)
      }
    })
  }, [])

  return (
    <main className="hero-section">
      <div className="hero-frame">
        <img src={heroSrc} alt={heroAlt} className="hero-image" />
      </div>
    </main>
  )
}
