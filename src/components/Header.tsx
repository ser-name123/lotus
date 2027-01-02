import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { fetchSiteSettings, type HeaderConfig } from '../lib/db'
import { useCart } from '../context/CartContext'
import { CartAddedDrawer } from './CartAddedDrawer'

const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  eventsLabel: 'EVENTS',
  shopLabel: 'SHOP- other than clothes',
  storeLabel: 'JAIPUR  STORE',
  submenu: [
    { label: 'Events', href: '/shop/events', visible: true },
    { label: 'Service packages', href: '/service-packages', visible: true },
    { label: 'Gift card', href: '/shop', visible: true },
    { label: 'Reworn garments', href: '/reworn-garments', visible: true },
    { label: 'One of a kind', href: '/one-of-a-kind', visible: true },
  ],
}

const MOBILE_SECONDARY_LINKS = [
  { label: 'A LIL BIT OF US', href: '/about', isRoute: true },
  { label: 'CONVERSATIONS', href: '/conversations', isRoute: true },
  { label: 'PEOPLE', href: '/people', isRoute: true },
  { label: 'IN-STORE SERVICES', href: '/in-store-services', isRoute: true },
  {
    label: 'INSTAGRAM',
    href: 'https://www.instagram.com/lotusveda/',
    isRoute: false,
  },
  { label: 'CONTACT US', href: '/connect', isRoute: true },
]

interface HeaderProps {
  currentPath: string
  onNavigate: (path: string) => void
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { totalItems } = useCart()
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false)
  const [logoUrl, setLogoUrl] = useState('/assets/lotus-veda-logo.png')
  const [headerCfg, setHeaderCfg] = useState<HeaderConfig>(DEFAULT_HEADER_CONFIG)
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileShopOpen, setMobileShopOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchSiteSettings().then((settings) => {
      if (!settings) return
      if (settings.header_logo_url) setLogoUrl(settings.header_logo_url)
      if (settings.header_config) setHeaderCfg(settings.header_config)
    })
  }, [])

  const visibleSubmenu = headerCfg.submenu.filter((item) => item.visible !== false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [currentPath])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShopMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShopMenuOpen(false)
        setMobileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  const closeMobileMenu = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    setMobileMenuOpen(false)
  }

  const handleRouteClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    event.preventDefault()
    setShopMenuOpen(false)
    closeMobileMenu()
    onNavigate(path)
  }

  return (
    <>
      <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="header-left">
          <a
            href="/"
            className="brand-logo-link"
            aria-label="Lotus Veda Home"
            onClick={(e) => handleRouteClick(e, '/')}
          >
            <img
              src={logoUrl}
              alt="Lotus Veda लोटस वेदा"
              className="brand-logo-img"
            />
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            <a
              href="/events"
              className={`nav-link${currentPath === '/events' ? ' is-active' : ''}`}
              data-text={headerCfg.eventsLabel}
              aria-current={currentPath === '/events' ? 'page' : undefined}
              onClick={(e) => handleRouteClick(e, '/events')}
            >
              {headerCfg.eventsLabel}
            </a>

            <div
              ref={dropdownRef}
              className={`nav-dropdown${shopMenuOpen ? ' is-open' : ''}`}
              onMouseEnter={() => setShopMenuOpen(true)}
              onMouseLeave={() => setShopMenuOpen(false)}
            >
              <button
                type="button"
                className="nav-link nav-dropdown-trigger"
                data-text={headerCfg.shopLabel}
                aria-expanded={shopMenuOpen}
                aria-haspopup="true"
                onClick={() => setShopMenuOpen((prev) => !prev)}
              >
                {headerCfg.shopLabel}
              </button>

              <ul className="nav-submenu" role="menu">
                {visibleSubmenu.map((item) => (
                  <li key={item.href} role="none">
                    <a
                      href={item.href}
                      role="menuitem"
                      className="nav-submenu-link"
                      onClick={(e) => handleRouteClick(e, item.href)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="header-right">
          {totalItems > 0 && (
            <button
              type="button"
              className={`nav-link nav-link--trigger${currentPath === '/cart' ? ' is-active' : ''}`}
              data-text={`CART (${totalItems})`}
              onClick={() => setCartDrawerOpen(true)}
            >
              CART ({totalItems})
            </button>
          )}

          <a
            href="/jaipur-store"
            className={`nav-link nav-link--store${
              currentPath === '/jaipur-store' ? ' is-active' : ''
            }`}
            data-text={headerCfg.storeLabel}
            aria-current={currentPath === '/jaipur-store' ? 'page' : undefined}
            onClick={(e) => handleRouteClick(e, '/jaipur-store')}
          >
            {headerCfg.storeLabel}
          </a>

          <button
            type="button"
            className={`mobile-menu-toggle${mobileMenuOpen ? ' is-open' : ''}`}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <span className="mobile-menu-label">
              {mobileMenuOpen ? 'CLOSE' : 'MENU'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`mobile-drawer-backdrop${mobileMenuOpen ? ' is-open' : ''}`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />

      <aside
        id="mobile-nav-drawer"
        className={`mobile-drawer${mobileMenuOpen ? ' is-open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-drawer-inner">
          <nav className="mobile-drawer-nav">
            <a
              href="/"
              className={`mobile-nav-link${currentPath === '/' ? ' is-active' : ''}`}
              onClick={(e) => handleRouteClick(e, '/')}
            >
              HOME
            </a>

            <a
              href="/events"
              className={`mobile-nav-link${currentPath === '/events' ? ' is-active' : ''}`}
              onClick={(e) => handleRouteClick(e, '/events')}
            >
              EVENTS
            </a>

            <div className="mobile-accordion">
              <button
                type="button"
                className="mobile-nav-link mobile-accordion-trigger"
                aria-expanded={mobileShopOpen}
                onClick={() => setMobileShopOpen((prev) => !prev)}
              >
                <span>SHOP- other than clothes</span>
                <span className="mobile-accordion-sign" aria-hidden="true">
                  {mobileShopOpen ? '−' : '+'}
                </span>
              </button>

              <div
                className={`mobile-accordion-panel${
                  mobileShopOpen ? ' is-open' : ''
                }`}
              >
                <ul className="mobile-submenu-list">
                  {visibleSubmenu.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="mobile-submenu-link"
                        onClick={(e) => handleRouteClick(e, item.href)}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href="/jaipur-store"
              className={`mobile-nav-link mobile-nav-link--store${
                currentPath === '/jaipur-store' ? ' is-active' : ''
              }`}
              onClick={(e) => handleRouteClick(e, '/jaipur-store')}
            >
              <span>{'JAIPUR  STORE'}</span>
              <span className="mobile-store-tag">Flagship</span>
            </a>
          </nav>

          <div className="mobile-drawer-divider" />

          <div className="mobile-secondary-grid">
            {MOBILE_SECONDARY_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.isRoute ? undefined : '_blank'}
                rel={item.isRoute ? undefined : 'noopener noreferrer'}
                className="mobile-secondary-link"
                onClick={(e) => {
                  if (item.isRoute) {
                    handleRouteClick(e, item.href)
                  } else {
                    closeMobileMenu()
                  }
                }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mobile-drawer-footer">
            <img
              src="/assets/bottom-menu-bar.png"
              alt="Connecting to the roots while moving forward"
              className="mobile-drawer-emblem"
            />
          </div>
        </div>
      </aside>

      <CartAddedDrawer
        open={cartDrawerOpen}
        item={null}
        onClose={() => setCartDrawerOpen(false)}
        onCheckout={() => {
          setCartDrawerOpen(false)
          onNavigate('/checkout')
        }}
        onViewCart={() => {
          setCartDrawerOpen(false)
          onNavigate('/cart')
        }}
      />
    </>
  )
}
