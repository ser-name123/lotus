import { useEffect, useState } from 'react'
import { CurrencyProvider } from './context/CurrencyContext'
import { CartProvider } from './context/CartContext'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { JaipurStorePage } from './pages/JaipurStorePage'
import { EventsPage } from './pages/EventsPage'
import { ShopEventsPage } from './pages/ShopEventsPage'
import { EventRegisterPage } from './pages/EventRegisterPage'
import { EventExperiencePage } from './pages/EventExperiencePage'
import { ShopPage } from './pages/ShopPage'
import { ServicePackagesPage } from './pages/ServicePackagesPage'
import { ServicePackageDetailPage } from './pages/ServicePackageDetailPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { PeoplePage } from './pages/PeoplePage'
import { AboutPage } from './pages/AboutPage'
import { DaydreamingPage } from './pages/DaydreamingPage'
import { ConversationArticlePage } from './pages/ConversationArticlePage'
import { InStoreServicesPage } from './pages/InStoreServicesPage'
import { ConnectPage } from './pages/ConnectPage'
import { AdminApp } from './admin/AdminApp'
import { hydrateRazorpayFromDb } from './lib/db'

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
          'img, .hero-frame, .store-photo-col, .event-upcoming-photo, .event-past-photo, .register-photo-frame, .people-card, .essay-frame, .journal-tile, .services-hero-frame, .giftcard-canvas, .norlha-hover-card, .experience-hero-frame, .experience-portrait-col, .experience-gallery-tile',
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
    hydrateRazorpayFromDb().catch(() => {})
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

  const isEventExperience = currentPath === '/events/experience'
  const isEventDetail =
    currentPath.startsWith('/events/') && !isEventExperience
  const isServicePackageDetail = currentPath.startsWith('/service-packages/')
  const isConversationArticle = currentPath.startsWith('/conversations/')
  const isScrollPage =
    currentPath === '/jaipur-store' ||
    currentPath === '/events' ||
    currentPath === '/shop/events' ||
    isEventExperience ||
    isEventDetail ||
    currentPath === '/shop' ||
    currentPath === '/gift-card' ||
    currentPath === '/service-packages' ||
    isServicePackageDetail ||
    currentPath === '/cart' ||
    currentPath === '/checkout' ||
    currentPath === '/reworn-garments' ||
    currentPath === '/one-of-a-kind' ||
    currentPath === '/people' ||
    currentPath === '/about' ||
    currentPath === '/daydreaming' ||
    currentPath === '/conversations' ||
    isConversationArticle ||
    currentPath === '/in-store-services' ||
    currentPath === '/connect'

  const renderPage = () => {
    if (currentPath === '/jaipur-store') {
      return <JaipurStorePage onNavigate={navigate} />
    }
    if (currentPath === '/events') return <EventsPage onNavigate={navigate} />
    if (currentPath === '/shop/events') {
      return <ShopEventsPage onNavigate={navigate} />
    }
    if (isEventExperience) {
      return <EventExperiencePage onNavigate={navigate} />
    }
    if (isEventDetail) {
      const slug = currentPath.slice('/events/'.length)
      return <EventRegisterPage slug={slug} onNavigate={navigate} />
    }
    if (currentPath === '/shop' || currentPath === '/gift-card') {
      return <ShopPage onNavigate={navigate} />
    }
    if (currentPath === '/service-packages') {
      return <ServicePackagesPage onNavigate={navigate} />
    }
    if (isServicePackageDetail) {
      const slug = currentPath.slice('/service-packages/'.length)
      return <ServicePackageDetailPage slug={slug} onNavigate={navigate} />
    }
    if (currentPath === '/cart') {
      return <CartPage onNavigate={navigate} />
    }
    if (currentPath === '/checkout') {
      return <CheckoutPage onNavigate={navigate} />
    }
    if (currentPath === '/reworn-garments') {
      return (
        <ComingSoonPage
          titleLight="REWORN"
          titleThin="GARMENTS"
          subtitle="Circular Wardrobe"
          description="A curated archive of pre-loved Lotus Veda pieces — returning soon."
        />
      )
    }
    if (currentPath === '/one-of-a-kind') {
      return (
        <ComingSoonPage
          titleLight="ONE OF"
          titleThin="A KIND"
          subtitle="Limited Editions"
          subtitleExtra="Things we find along the way."
          description={
            'Collected from different corners, people, workshops and markets.\nArt, textiles, objects, books, jewellery and everything in between, each with a story.\nA growing collection of interesting finds.\nWhen it’s gone, it’s gone.'
          }
        />
      )
    }
    if (currentPath === '/people') return <PeoplePage />
    if (currentPath === '/about') return <AboutPage />
    if (currentPath === '/daydreaming' || currentPath === '/conversations') {
      return <DaydreamingPage onNavigate={navigate} />
    }
    if (isConversationArticle) {
      const slug = currentPath.slice('/conversations/'.length)
      return <ConversationArticlePage slug={slug} onNavigate={navigate} />
    }
    if (currentPath === '/in-store-services') {
      return <InStoreServicesPage onNavigate={navigate} />
    }
    if (currentPath === '/connect') return <ConnectPage />
    return <HomePage />
  }

  const isAdminRoute =
    currentPath === '/admin' || currentPath.startsWith('/admin/')

  if (isAdminRoute) {
    return (
      <CurrencyProvider>
        <AdminApp currentPath={currentPath} onNavigate={navigate} />
      </CurrencyProvider>
    )
  }

  if (currentPath === '/checkout') {
    return (
      <CurrencyProvider>
        <CartProvider>
          <CheckoutPage onNavigate={navigate} />
        </CartProvider>
      </CurrencyProvider>
    )
  }

  return (
    <CurrencyProvider>
      <CartProvider>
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
      </CartProvider>
    </CurrencyProvider>
  )
}

export default App
