import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { HERO_CLIPS } from '../../data/content'

/* Logonun dört köşesinde oynayan kısa filmler.
   Açılış: dört film rastgele köşelere 0,75 sn arayla açılır.
   Sonra sürekli yer değiştirirler: rastgele iki film sırayla kapanır,
   birbirinin köşesinde aynı açılma animasyonuyla yeniden açılır. Diğer ikisi
   o sırada oynamaya devam eder: ekranda her an en az iki film vardır.
   Köşelerin yeri: Hero.css → .hero__clip[data-slot] */
const SLOTS = ['tl', 'tr', 'br', 'bl']
const SHUT = 'inset(50% 0% 50% 0%)'
const OPEN = 'inset(0% 0% 0% 0%)'
const STAGGER = 0.75
const OPENING = 1.1
const CLOSING = 0.9
const REST = 2.4 // iki yer değiştirme arasında dördünün birlikte oynadığı süre

export default function HeroClips({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      const hero = root.current.closest('.hero')
      const clips = [...root.current.querySelectorAll('.hero__clip')]
      const videos = clips.map((clip) => clip.querySelector('video'))
      const shown = clips.map(() => false)
      let inView = true
      let loops = []

      const show = (tl, k, at) =>
        tl
          .call(() => {
            shown[k] = true
            gsap.set(clips[k], { autoAlpha: 1 })
            videos[k].play().catch(() => {})
          }, null, at)
          .fromTo(clips[k], { clipPath: SHUT }, { clipPath: OPEN, duration: OPENING, ease: 'fern', immediateRender: false }, at + 0.01)
          .fromTo(videos[k], { scale: 1.16 }, { scale: 1, duration: 2, ease: 'fernOut', immediateRender: false }, at + 0.01)

      const hide = (tl, k, at) =>
        tl.to(clips[k], { clipPath: SHUT, duration: CLOSING, ease: 'fern' }, at).call(() => {
          shown[k] = false
          gsap.set(clips[k], { autoAlpha: 0 })
          videos[k].pause()
        }, null, at + CLOSING)

      // Rastgele iki film yer değiştirir; aynı çift üst üste seçilmez
      let last = ''
      const swap = () => {
        let pair
        do pair = gsap.utils.shuffle([0, 1, 2, 3]).slice(0, 2)
        while ([...pair].sort().join() === last)
        last = [...pair].sort().join()
        const [p, q] = pair
        const tl = gsap.timeline({ delay: REST, paused: !inView, onComplete: swap })
        hide(tl, p, 0)
        hide(tl, q, STAGGER)
        const free = STAGGER + CLOSING + 0.05
        tl.call(() => {
          const slot = clips[p].dataset.slot
          clips[p].dataset.slot = clips[q].dataset.slot
          clips[q].dataset.slot = slot
        }, null, free)
        show(tl, p, free + 0.05)
        show(tl, q, free + 0.05 + STAGGER)
        loops = [tl]
      }

      const start = () => {
        gsap.utils.shuffle([...SLOTS]).forEach((slot, k) => (clips[k].dataset.slot = slot))
        const tl = gsap.timeline({ paused: !inView, onComplete: swap })
        clips.forEach((_, k) => show(tl, k, k * STAGGER))
        loops = [tl]
      }

      // Filmler oynamaya hazır olunca başlar; geciken olursa beklenmez
      let begun = false
      const begin = () => {
        if (begun) return
        begun = true
        start()
      }
      const check = () => videos.every((v) => v.readyState >= 2) && begin()
      videos.forEach((v) => {
        v.addEventListener('loadeddata', check)
        v.preload = 'auto'
        v.load()
      })
      const fallback = gsap.delayedCall(5, begin)
      check()

      // Hero ekranda değilken filmler durur, dönünce kaldığı yerden sürer
      const watch = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting
        loops.forEach((loop) => loop.paused(!inView))
        videos.forEach((v, k) => {
          if (!inView) v.pause()
          else if (shown[k]) v.play().catch(() => {})
        })
      })
      watch.observe(hero)

      return () => {
        fallback.kill()
        watch.disconnect()
        loops.forEach((loop) => loop.kill())
        videos.forEach((v) => {
          v.removeEventListener('loadeddata', check)
          v.pause()
        })
      }
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <div ref={root} className="hero__clips" aria-hidden="true">
      {HERO_CLIPS.map((src, k) => (
        <div key={src} className="hero__clip" data-slot={SLOTS[k % SLOTS.length]}>
          <video src={src} muted loop playsInline preload="none" disablePictureInPicture />
        </div>
      ))}
    </div>
  )
}
