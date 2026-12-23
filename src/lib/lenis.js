import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion'

let lenis = null

/** Lenis'i GSAP ticker'ına bağlar. Temizlik fonksiyonu döndürür. */
export function initLenis() {
  if (prefersReducedMotion()) return () => {}

  lenis = new Lenis({
    duration: 1.4,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
  })

  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export const getLenis = () => lenis

/** Yumuşak anchor kaydırma — Lenis yoksa native fallback */
export function scrollToTarget(target, { offset = 0 } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.6, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) })
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}

/** Anında atla (bölüm geçişi perdesi kapalıyken) — kilitliyken de çalışır */
export function jumpTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  // Süren bir snap (Journey) atlamayı geri çekmesin
  ScrollTrigger.getAll().forEach((t) => {
    const snap = t.vars.snap && t.getTween(true)
    if (typeof snap?.kill === 'function') snap.kill()
  })
  // data-jump="end": sabitlenen son bölümde (Contact) sahnenin sonuna gider
  const y =
    el.dataset.jump === 'end'
      ? document.documentElement.scrollHeight - window.innerHeight
      : el.getBoundingClientRect().top + window.scrollY
  // Önce tarayıcı, sonra Lenis: Lenis hedefi zaten o sanıyorsa atlamayı yok sayar
  window.scrollTo(0, y)
  lenis?.scrollTo(y, { immediate: true, force: true })
}

/** Sayfanın başına anında dön (intro açılırken) — kilitliyken de çalışır */
export function resetScroll() {
  window.scrollTo(0, 0)
  lenis?.scrollTo(0, { immediate: true, force: true })
}

export function lockScroll(locked) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
