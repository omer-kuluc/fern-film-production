import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { preloadImages } from '../../lib/preload'
import { LOGO } from '../../data/content'
import './Intro.css'

/* Intro — eski film başlangıcı (film leader).
   5 → 1 geri sayım: her sayıda ibre bir tur döner, renk bir adım koyulaşır
   (eski kâğıt → toprak → yosun → eğrelti yeşili → sitenin siyahı).
   Sonunda halka bir kamera irisi gibi açılır, içinden hero görünür.
   Yükleme (fontlar + logo + fotoğraflar) bitmediyse son sayıda bekler. */

const FROM = 5
const SECONDS = 1.4 // sayı başına süre
const ONCE_PER_SESSION = false // true: aynı oturumda ikinci kez gösterme
const KEY = 'fern-intro-seen'

function shouldSkip() {
  if (prefersReducedMotion()) return true
  try {
    return ONCE_PER_SESSION && sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export default function Intro({ fontsReady, onDone }) {
  const root = useRef(null)
  const timeline = useRef(null)
  const loaded = useRef(false)
  const [skip] = useState(shouldSkip)
  const [count, setCount] = useState(FROM)
  const [gone, setGone] = useState(false)
  const [logoReady, setLogoReady] = useState(false)
  const [imagesReady, setImagesReady] = useState(false)

  /* Atlanıyorsa siteyi hemen başlat */
  useEffect(() => {
    if (skip) onDone()
  }, [skip, onDone])

  /* Hero'nun logosu hazır olsun */
  useEffect(() => {
    const img = new Image()
    const done = () => setLogoReady(true)
    img.onload = done
    img.onerror = done
    img.src = LOGO
  }, [])

  /* Herbarium ve Philosophy fotoğrafları da perde açılmadan insin */
  useEffect(() => {
    preloadImages().then(() => setImagesReady(true))
  }, [])

  /* Yükleme bitince, son sayıda bekleyen film devam eder */
  useEffect(() => {
    loaded.current = fontsReady && logoReady && imagesReady
    if (loaded.current && timeline.current?.paused()) timeline.current.resume()
  }, [fontsReady, logoReady, imagesReady])

  useGSAP(
    () => {
      if (skip) return
      const el = root.current
      const q = gsap.utils.selector(el)
      const ring = q('.leader__ring')[0]
      const iris = { r: 0 }

      const tl = gsap.timeline({ onComplete: () => setGone(true) })
      timeline.current = tl

      for (let n = FROM; n >= 1; n--) {
        const at = (FROM - n) * SECONDS
        tl.call(() => setCount(n), null, at)
        tl.fromTo(
          q('.leader__gate'),
          { '--a': '0deg' },
          { '--a': '360deg', duration: SECONDS, ease: 'none', immediateRender: false },
          at,
        )
      }

      const end = FROM * SECONDS
      tl.call(
        () => {
          if (!loaded.current) tl.pause()
        },
        null,
        end - 0.02,
      )
        .call(
          () => {
            try {
              sessionStorage.setItem(KEY, '1')
            } catch {
              /* depolama kapalıysa sorun değil */
            }
            el.classList.add('is-leaving')
          },
          null,
          end,
        )
        // Sayı, ibre ve film kenarları çekilir; yalnızca halka kalır
        .to(q('.leader__digit'), { autoAlpha: 0, scale: 0.9, duration: 0.9, ease: 'fern' }, end)
        .to(q('.leader__sweep, .leader__cross, .leader__dust'), { autoAlpha: 0, duration: 0.9, ease: 'fern' }, end)
        .to(q('.leader__perf--l'), { xPercent: -100, duration: 1.2, ease: 'fern' }, end)
        .to(q('.leader__perf--r'), { xPercent: 100, duration: 1.2, ease: 'fern' }, end)
        // Site, iris açılmadan önce ve ekran kapalıyken kurulur: ağır iş animasyona denk gelmez
        .call(onDone, null, end + 0.3)
        .to(
          iris,
          {
            r: () => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40,
            duration: 2.6,
            ease: 'fern',
            onUpdate() {
              el.style.setProperty('--iris', `${iris.r}px`)
              // İris halkaya değince onu dışarı iter
              gsap.set(ring, { scale: Math.max(1, iris.r / (ring.offsetWidth / 2)) })
            },
          },
          end + 0.85,
        )
    },
    { scope: root },
  )

  if (skip || gone) return null

  return (
    <div ref={root} className="leader" data-count={count} role="status" aria-label="Loading">
      <div className="leader__gate" aria-hidden="true">
        <span className="leader__sweep" />
        <span className="leader__cross" />
        <span className="leader__dust" />
      </div>
      <span className="leader__perf leader__perf--l" aria-hidden="true" />
      <span className="leader__perf leader__perf--r" aria-hidden="true" />
      <span className="leader__ring" aria-hidden="true" />
      <span className="leader__digit" aria-hidden="true">
        <span key={count}>{count}</span>
      </span>
    </div>
  )
}
