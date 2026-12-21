const FOOTER_PRIMARY_LINKS = [
  { label: 'A LIL MORE OF US', href: '#about' },
  { label: 'DAYDREAMING', href: '#daydreaming' },
  { label: 'PEOPLE', href: '#people' },
  { label: 'IN-STORE SERVICES', href: '#in-store-services' },
]

export function Footer() {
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
          <a key={link.label} href={link.href} className="footer-link">
            {link.label}
          </a>
        ))}
      </nav>

      <div className="footer-links-group footer-links-group--right">
        <span className="footer-text-item">INSTAGRAM</span>
        <a href="#connect" className="footer-link">
          CONNECT
        </a>
      </div>
    </footer>
  )
}
