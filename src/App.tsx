import { useEffect, useState } from 'react'
import { CurrencyProvider } from './context/CurrencyContext'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { JaipurStorePage } from './pages/JaipurStorePage'
import { EventsPage } from './pages/EventsPage'
import { EventRegisterPage } from './pages/EventRegisterPage'
import { ShopPage } from './pages/ShopPage'
import { PeoplePage } from './pages/PeoplePage'
import { AboutPage } from './pages/AboutPage'
import { DaydreamingPage } from './pages/DaydreamingPage'
import { InStoreServicesPage } from './pages/InStoreServicesPage'
import { ConnectPage } from './pages/ConnectPage'

function normalizePath(pathname: string) {
  const cleaned = pathname.replace(/\/+$/, '') || '/'
  return cleaned
}

function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname),
  )

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname))
      window.scrollTo({ top: 0 })
    }

    const isProtectedImageTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false
      return Boolean(
        target.closest(
          'img, .hero-frame, .store-photo-col, .event-upcoming-photo, .event-past-photo, .register-photo-frame, .people-card, .essay-frame, .journal-tile, .services-hero-frame, .giftcard-canvas, .norlha-hover-card',
        ),
      )
    }

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault()
    }

    const handleDragStart = (event: DragEvent) => {
      if (isProtectedImageTarget(event.target)) {
        event.preventDefault()
      }
    }

    window.addEventListener('popstate', handlePopState)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('dragstart', handleDragStart)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('dragstart', handleDragStart)
    }
  }, [])

  const navigate = (path: string) => {
    const nextPath = normalizePath(path)
    if (nextPath !== currentPath) {
      window.history.pushState({}, '', nextPath)
      setCurrentPath(nextPath)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isEventDetail = currentPath.startsWith('/events/')
  const isScrollPage =
    currentPath === '/jaipur-store' ||
    currentPath === '/events' ||
    currentPath === '/shop' ||
    currentPath === '/gift-card' ||
    currentPath === '/people' ||
    currentPath === '/about' ||
    currentPath === '/daydreaming' ||
    currentPath === '/conversations' ||
    currentPath === '/in-store-services' ||
    currentPath === '/connect' ||
    isEventDetail

  const renderPage = () => {
    if (currentPath === '/jaipur-store') {
      return <JaipurStorePage onNavigate={navigate} />
    }
    if (currentPath === '/events') return <EventsPage onNavigate={navigate} />
    if (currentPath === '/shop' || currentPath === '/gift-card') {
      return <ShopPage />
    }
    if (currentPath === '/people') return <PeoplePage />
    if (currentPath === '/about') return <AboutPage />
    if (currentPath === '/daydreaming' || currentPath === '/conversations') {
      return <DaydreamingPage />
    }
    if (currentPath === '/in-store-services') {
      return <InStoreServicesPage onNavigate={navigate} />
    }
    if (currentPath === '/connect') return <ConnectPage />
    if (isEventDetail) {
      const slug = currentPath.slice('/events/'.length)
      return <EventRegisterPage slug={slug} onNavigate={navigate} />
    }
    return <HomePage />
  }

  return (
    <CurrencyProvider>
      <div
        className={`page ${isScrollPage ? 'page--scroll' : 'page--home'}`}
        id="home"
      >
        <Header currentPath={currentPath} onNavigate={navigate} />
        <div key={currentPath} className="page-transition">
          {renderPage()}
        </div>
        <Footer onNavigate={navigate} />
      </div>
    </CurrencyProvider>
  )
}

export default App
