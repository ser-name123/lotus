import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { JaipurStorePage } from './pages/JaipurStorePage'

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

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path: string) => {
    const nextPath = normalizePath(path)
    if (nextPath !== currentPath) {
      window.history.pushState({}, '', nextPath)
      setCurrentPath(nextPath)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isJaipurStore = currentPath === '/jaipur-store'

  return (
    <div
      className={`page ${isJaipurStore ? 'page--scroll' : 'page--home'}`}
      id="home"
    >
      <Header currentPath={currentPath} onNavigate={navigate} />
      <div key={currentPath} className="page-transition">
        {isJaipurStore ? <JaipurStorePage /> : <HomePage />}
      </div>
      <Footer />
    </div>
  )
}

export default App
