import { useEffect, useRef } from 'react'

export function useScrollReveal<T extends HTMLElement>() {
  const containerRef = useRef<T>(null)

  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const revealAll = () => {
      root
        .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
        .forEach((el) => el.classList.add('is-revealed'))
    }

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      revealAll()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.01, rootMargin: '0px 0px -10px 0px' },
    )

    const observePending = () => {
      const pending = root.querySelectorAll<HTMLElement>(
        '[data-reveal]:not(.is-revealed)',
      )
      pending.forEach((el) => observer.observe(el))
    }

    observePending()

    const mutationObserver = new MutationObserver(() => {
      observePending()
    })
    mutationObserver.observe(root, { childList: true, subtree: true })

    return () => {
      mutationObserver.disconnect()
      observer.disconnect()
    }
  }, [])

  return containerRef
}
