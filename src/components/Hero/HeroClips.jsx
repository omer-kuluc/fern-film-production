import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { HERO_CLIPS } from '../../data/content'

/* Logonun dört köşesinde oynayan kısa filmler.
   Açılış: dört film rastgele köşelere kısa aralıkla açılır.
   Sonra hiç durmadan yer değiştirirler. Her turda dört köşe iki çifte ayrılır
   (yan yana, alt alta ya da çapraz; üst üste aynı eşleşme gelmez): önce bir çift
   kapanıp birbirinin köşesinde açılır, o açılırken öbür çift kapanır.
   En uzun süredir açık olan film hep önce kapanır: hiçbir film 3 saniyeden
   uzun açık kalmaz, ekranda her an en az iki film vardır.
   Köşelerin yeri: Hero.css → .hero__clip[data-slot] */
const SLOTS = ['tl', 'tr', 'br', 'bl']
const SHUT = 'inset(50% 0% 50% 0%)'
const OPEN = 'inset(0% 0% 0% 0%)'
const MATCHES = [
  [['tl', 'tr'], ['bl', 'br']],
  [['tl', 'bl'], ['tr', 'br']],
  [['tl', 'br'], ['tr', 'bl']],
]
const FIRST = 0.45 // açılışta filmler arası
const STAGGER = 0.15 // bir çiftin iki filmi arası
const OPENING = 0.8
const CLOSING = 0.6
const OFFSET = 0.7 // ikinci çift, birincisi açılmaya başlarken kapanır
const REST = 0.2 // iki tur arasında dördünün birlikte oynadığı süre
// Bir turun süresi: film içindeki yavaş yakınlaşma turu uzatmasın diye sabit
const ROUND = OFFSET + STAGGER * 2 + CLOSING + 0.05 + OPENING + REST

export default function HeroClips({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      const hero = root.current.closest('.hero')
      const clips = [...root.current.querySelectorAll('.hero__clip')]
      const videos = clips.map((clip) => clip.querySelector('video'))
      const shown = clips.map(() => false)
      const since = clips.map(() => 0) // her filmin en son açıldığı an
      let inView = true
      let loops = []

      const show = (tl, k, at) =>
        tl
          .call(() => {
            shown[k] = true
            since[k] = performance.now()
            gsap.set(clips[k], { autoAlpha: 1 })
            videos[k].play().catch(() => {})
          }, null, at)
          .fromTo(clips[k], { clipPath: SHUT }, { clipPath: OPEN, duration: OPENING, ease: 'fern', immediateRender: false }, at + 0.01)
          .fromTo(videos[k], { scale: 1.16 }, { scale: 1, duration: 1.6, ease: 'fernOut', immediateRender: false }, at + 0.01)

      const hide = (tl, k, at) =>
        tl.to(clips[k], { clipPath: SHUT, duration: CLOSING, ease: 'fern' }, at).call(() => {
          shown[k] = false
          gsap.set(clips[k], { autoAlpha: 0 })
          videos[k].pause()
        }, null, at + CLOSING)

      // Bir tur: iki çift art arda yer değiştirir
      let last = -1
      const swap = () => {
        let m
        do m = Math.floor(Math.random() * MATCHES.length)
        while (m === last)
        last = m
        const at = (slot) => clips.findIndex((clip) => clip.dataset.slot === slot)
        // Çiftin içinde ve çiftler arasında: en uzun süredir açık olan önce
        const pairs = MATCHES[m]
          .map(([a, b]) => [at(a), at(b)].sort((x, y) => since[x] - since[y]))
          .sort((x, y) => since[x[0]] - since[y[0]])
        const tl = gsap.timeline({ paused: !inView })
        pairs.forEach(([p, q], n) => {
          const t = n * OFFSET
          hide(tl, p, t)
          hide(tl, q, t + STAGGER)
          const free = t + STAGGER + CLOSING + 0.03
          tl.call(() => {
            const slot = clips[p].dataset.slot
            clips[p].dataset.slot = clips[q].dataset.slot
            clips[q].dataset.slot = slot
          }, null, free)
          show(tl, p, free + 0.02)
          show(tl, q, free + 0.02 + STAGGER)
        })
        tl.call(swap, null, ROUND)
        // Önceki turun son yakınlaşması bitene kadar o da yaşar
        loops = [...loops.slice(-1), tl]
      }

      const start = () => {
        gsap.utils.shuffle([...SLOTS]).forEach((slot, k) => (clips[k].dataset.slot = slot))
        const tl = gsap.timeline({ paused: !inView, onComplete: swap })
        clips.forEach((_, k) => show(tl, k, k * FIRST))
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
