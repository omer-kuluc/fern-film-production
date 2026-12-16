import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, DUR, STAGGER } from '../../lib/motion'
import { revealFade } from '../../lib/reveals'
import { scrollToTarget } from '../../lib/lenis'
import Logo from '../Logo/Logo'
import MobileMenu from './MobileMenu'
import { NAV_LINKS } from './links'
import './Navbar.css'

const DESKTOP = '(width >= 768px)'

export default function Navbar({ ready, onNavigate }) {
  const root = useRef(null)
  const toggleRef = useRef(null)
  const [open, setOpen] = useState(false)
  const openRef = useRef(open)
  const hiddenRef = useRef(false)

  useEffect(() => {
    openRef.current = open
  }, [open])

  /* ---- Giriş + scroll davranışı ---------------------------------------- */
  useGSAP(
    () => {
      if (!ready) return
      const nav = root.current

      revealFade(nav.querySelectorAll('[data-reveal]'), {
        delay: 0.9,
        y: -10,
        stagger: STAGGER.base,
      })

      // Aşağı kaydırınca gizlen, yukarı kaydırınca geri gel
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate(self) {
          const y = self.scroll()
          nav.classList.toggle('is-scrolled', y > 24)
          if (openRef.current) return

          const hide = self.direction === 1 && y > window.innerHeight * 0.4
          if (hide !== hiddenRef.current) {
            hiddenRef.current = hide
            gsap.to(nav, { yPercent: hide ? -100 : 0, duration: DUR.s, ease: 'fern', overwrite: 'auto' })
          }
        },
      })
    },
    { scope: root, dependencies: [ready] },
  )

  /* Menü açılınca nav her zaman görünür olsun */
  useEffect(() => {
    if (!open) return
    hiddenRef.current = false
    gsap.to(root.current, { yPercent: 0, duration: DUR.xs, overwrite: 'auto' })
  }, [open])

  /* Esc ile kapat; masaüstüne geçilirse menüyü kapat */
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia(DESKTOP)
    const onMq = (e) => e.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  /* Bölüm bağlantıları klaket geçişiyle gider; logo yumuşak kaydırır */
  const travel = useCallback(
    (id) => {
      const link = NAV_LINKS.find((l) => l.id === id)
      if (link && onNavigate) onNavigate(link)
      else scrollToTarget(`#${id}`)
    },
    [onNavigate],
  )

  const go = useCallback(
    (e, id) => {
      e.preventDefault()
      if (id === 'top') scrollToTarget(document.body)
      else travel(id)
    },
    [travel],
  )

  const closeAndGo = useCallback(
    (e, id) => {
      e.preventDefault()
      setOpen(false)
      // Menünün kapanışı başlasın, sonra geç
      setTimeout(() => travel(id), 350)
    },
    [travel],
  )

  return (
    <>
      <header ref={root} className={`nav ${open ? 'is-open' : ''}`}>
        <div className="nav__inner grid">
          <a href="#top" className="nav__brand" aria-label="Fern — home" onClick={(e) => go(e, 'top')}>
            <Logo play={ready} delay={0.6} />
          </a>

          <nav className="nav__links" aria-label="Primary">
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.id} data-reveal>
                  <a href={`#${link.id}`} className="nav__link" onClick={(e) => go(e, link.id)}>
                    <span className="roll">
                      <span className="roll__a t-mono">{link.label}</span>
                      <span className="roll__b" aria-hidden="true">
                        {link.label}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle t-mono"
            data-reveal
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="nav__toggle-label">
              <span>Menu</span>
              <span aria-hidden="true">Close</span>
            </span>
            <span className="nav__toggle-icon" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <MobileMenu open={open} originRef={toggleRef} onNavigate={closeAndGo} />
    </>
  )
}
