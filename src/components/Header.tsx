import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from '../context/CurrencyContext'

const SHOP_SUBMENU = [
  { label: 'Events', href: '/events', isRoute: true },
  { label: 'Service packages', href: '/in-store-services', isRoute: true },
  { label: 'Gift card', href: '/shop', isRoute: true },
  { label: 'Reworn garments', href: '/shop', isRoute: true },
  { label: 'One of a kind', href: '/shop', isRoute: true },
]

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
  { label: 'CONNECT', href: '/connect', isRoute: true },
]

interface HeaderProps {
  currentPath: string
  onNavigate: (path: string) => void
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { currency, setCurrency } = useCurrency()
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileShopOpen, setMobileShopOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const currencyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 12)
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0)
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
      if (
        currencyRef.current &&
        !currencyRef.current.contains(event.target as Node)
      ) {
        setCurrencyMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShopMenuOpen(false)
        setCurrencyMenuOpen(false)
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
              src="/assets/lotus-veda-logo.png"
              alt="Lotus Veda लोटस वेदा"
              className="brand-logo-img"
            />
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            <a
              href="/events"
              className={`nav-link${currentPath === '/events' ? ' is-active' : ''}`}
              data-text="EVENTS"
              aria-current={currentPath === '/events' ? 'page' : undefined}
              onClick={(e) => handleRouteClick(e, '/events')}
            >
              EVENTS
            </a>

            <div
              ref={dropdownRef}
              className={`nav-dropdown${shopMenuOpen ? ' is-open' : ''}`}
              onMouseEnter={() => setShopMenuOpen(true)}
              onMouseLeave={() => setShopMenuOpen(false)}
            >
              <a
                href="/shop"
                className={`nav-link nav-dropdown-trigger${
                  currentPath === '/shop' ? ' is-active' : ''
                }`}
                data-text="SHOP- other than clothes"
                aria-expanded={shopMenuOpen}
                aria-haspopup="true"
                aria-current={currentPath === '/shop' ? 'page' : undefined}
                onClick={(e) => handleRouteClick(e, '/shop')}
              >
                SHOP- other than clothes
              </a>

              <ul className="nav-submenu" role="menu">
                {SHOP_SUBMENU.map((item) => (
                  <li key={item.label} role="none">
                    <a
                      href={item.href}
                      role="menuitem"
                      className="nav-submenu-link"
                      onClick={(e) => {
                        if (item.isRoute) {
                          handleRouteClick(e, item.href)
                        } else {
                          setShopMenuOpen(false)
                        }
                      }}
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
          <div
            ref={currencyRef}
            className={`header-currency-dropdown${
              currencyMenuOpen ? ' is-open' : ''
            }`}
            onMouseEnter={() => setCurrencyMenuOpen(true)}
            onMouseLeave={() => setCurrencyMenuOpen(false)}
          >
            <button
              type="button"
              className="header-currency-trigger"
              aria-haspopup="listbox"
              aria-expanded={currencyMenuOpen}
              aria-label={`Currency: ${currency}`}
              onClick={() => setCurrencyMenuOpen((prev) => !prev)}
            >
              {currency}
            </button>

            <ul className="header-currency-menu" role="listbox">
              {CURRENCY_LIST.map((code) => (
                <li key={code} role="option" aria-selected={currency === code}>
                  <button
                    type="button"
                    className={`header-currency-option${
                      currency === code ? ' is-active' : ''
                    }`}
                    onClick={() => {
                      setCurrency(code as CurrencyCode)
                      setCurrencyMenuOpen(false)
                    }}
                  >
                    {code}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <a
            href="/jaipur-store"
            className={`nav-link nav-link--store${
              currentPath === '/jaipur-store' ? ' is-active' : ''
            }`}
            data-text={'JAIPUR  STORE'}
            aria-current={currentPath === '/jaipur-store' ? 'page' : undefined}
            onClick={(e) => handleRouteClick(e, '/jaipur-store')}
          >
            {'JAIPUR  STORE'}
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

        {scrollProgress > 0 && (
          <div
            className="header-scroll-progress"
            style={{ transform: `scaleX(${scrollProgress})` }}
            aria-hidden="true"
          />
        )}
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
                  {SHOP_SUBMENU.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="mobile-submenu-link"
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

          <div className="mobile-currency-row">
            <span className="mobile-currency-label">CURRENCY</span>
            <div className="mobile-currency-pills">
              {CURRENCY_LIST.map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`mobile-currency-pill${
                    currency === code ? ' is-active' : ''
                  }`}
                  onClick={() => setCurrency(code)}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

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
    </>
  )
}
