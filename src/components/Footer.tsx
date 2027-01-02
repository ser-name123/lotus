import { useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { fetchSiteSettings, type FooterConfig } from '../lib/db'

const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  instagramUrl: 'https://www.instagram.com/lotusveda/',
  centerLinks: [
    { label: 'A LIL BIT OF US', href: '/about', visible: true },
    { label: 'CONVERSATIONS', href: '/conversations', visible: true },
    { label: 'PEOPLE', href: '/people', visible: true },
    { label: 'IN-STORE SERVICES', href: '/in-store-services', visible: true },
  ],
  rightLinks: [
    {
      label: 'INSTAGRAM',
      href: 'https://www.instagram.com/lotusveda/',
      external: true,
      visible: true,
    },
    { label: 'CONTACT US', href: '/connect', external: false, visible: true },
  ],
}

interface FooterProps {
  onNavigate: (path: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  const [emblemUrl, setEmblemUrl] = useState('/assets/bottom-menu-bar.png')
  const [footerCfg, setFooterCfg] = useState<FooterConfig>(DEFAULT_FOOTER_CONFIG)

  useEffect(() => {
    fetchSiteSettings().then((settings) => {
      if (!settings) return
      if (settings.footer_emblem_url) setEmblemUrl(settings.footer_emblem_url)
      if (settings.footer_config) setFooterCfg(settings.footer_config)
    })
  }, [])

  const handleLinkClick = (
    e: ReactMouseEvent<HTMLAnchorElement>,
    href: string,
    isExternal?: boolean,
  ) => {
    if (isExternal || href.startsWith('http')) return
    e.preventDefault()
    onNavigate(href)
  }

  return (
    <footer className="site-footer">
      <div className="footer-emblem">
        <img
          src={emblemUrl}
          alt="Connecting to the roots while moving forward"
          className="footer-emblem-img"
        />
      </div>

      <nav
        className="footer-links-group footer-links-group--center"
        aria-label="Footer navigation"
      >
        {footerCfg.centerLinks
          .filter((l) => l.visible !== false)
          .map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="footer-link"
              data-text={link.label}
              onClick={(e) => handleLinkClick(e, link.href, link.external)}
            >
              {link.label}
            </a>
          ))}
      </nav>

      <div className="footer-links-group footer-links-group--right">
        {footerCfg.rightLinks
          .filter((l) => l.visible !== false)
          .map((link) => {
            const isExt = Boolean(link.external || link.href.startsWith('http'))
            return (
              <a
                key={link.label}
                href={link.href}
                target={isExt ? '_blank' : undefined}
                rel={isExt ? 'noopener noreferrer' : undefined}
                className="footer-link"
                data-text={link.label}
                onClick={(e) => handleLinkClick(e, link.href, isExt)}
              >
                {link.label}
              </a>
            )
          })}
      </div>
    </footer>
  )
}
