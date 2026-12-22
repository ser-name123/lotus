import type { MouseEvent as ReactMouseEvent } from 'react'

const FOOTER_PRIMARY_LINKS = [
  { label: 'A LIL BIT OF US', href: '/about', isRoute: true },
  { label: 'CONVERSATIONS', href: '/conversations', isRoute: true },
  { label: 'PEOPLE', href: '/people', isRoute: true },
  { label: 'IN-STORE SERVICES', href: '/in-store-services', isRoute: true },
]

interface FooterProps {
  onNavigate: (path: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLinkClick = (
    e: ReactMouseEvent<HTMLAnchorElement>,
    href: string,
    isRoute: boolean,
  ) => {
    if (!isRoute) return
    e.preventDefault()
    onNavigate(href)
  }

  return (
    <footer className="site-footer">
      <div className="footer-emblem">
        <img
          src="/assets/bottom-menu-bar.png"
          alt="Connecting to the roots while moving forward"
          className="footer-emblem-img"
        />
      </div>

      <nav
        className="footer-links-group footer-links-group--center"
        aria-label="Footer navigation"
      >
        {FOOTER_PRIMARY_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="footer-link"
            data-text={link.label}
            onClick={(e) => handleLinkClick(e, link.href, link.isRoute)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="footer-links-group footer-links-group--right">
        <a
          href="https://www.instagram.com/lotusveda/"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
          data-text="INSTAGRAM"
        >
          INSTAGRAM
        </a>
        <a
          href="/connect"
          className="footer-link"
          data-text="CONNECT"
          onClick={(e) => handleLinkClick(e, '/connect', true)}
        >
          CONNECT
        </a>
      </div>
    </footer>
  )
}
