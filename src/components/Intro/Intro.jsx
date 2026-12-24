import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { preloadImages } from '../../lib/preload'
import { LOGO } from '../../data/content'
import './Intro.css'

/* Intro — eski film başlangıcı (film leader).
   5 → 1 geri sayım: her sayıda ibre bir tur döner, renk bir adım koyulaşır
   (eski kâğıt → toprak → yosun → eğrelti yeşili → sitenin siyahı).
   Sonunda halka bir kamera irisi gibi açılır, içinden hero görünür.
   Yükleme (fontlar + logo + fotoğraflar) bitmediyse son sayıda bekler.

   Film yaşlıdır: kare titrer, ışık kırpışır, toz ve lekeler her karede yer
   değiştirir, sayı arada bir kayar. Sayı ilerledikçe film gençleşir (AGE):
   5–3 elle çizilmiş gibi italik serif ve tozlu, 2–1 temiz ve durağan.
   Alttaki not görüntünün o günkü malzemesini söyler; son sayı, bir üretken
   modelin yaptığı gibi gürültüden çözülerek belirir. */

const FROM = 5
const SECONDS = 1.4 // sayı başına süre
const ONCE_PER_SESSION = false // true: aynı oturumda ikinci kez gösterme
const KEY = 'fern-intro-seen'
const AGE = { 5: 1, 4: 0.85, 3: 0.6, 2: 0.25, 1: 0 }
const NOTES = { 5: 'Silver halide', 4: 'Celluloid, 24 fps', 3: 'Magnetic tape', 2: 'Pixels', 1: 'Latent space' }
const FPS = 14 // eski projektörün kırpışma hızı

/* Toz, leke ve kıllar: bir kez çizilir, her karede yeri değişir */
function dustTile() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  const r = Math.random
  for (let i = 0; i < 16; i++) {
    const [x, y, s] = [r() * 512, r() * 512, 18 + r() * 60]
    const b = g.createRadialGradient(x, y, 0, x, y, s)
    b.addColorStop(0, `rgb(20 22 20 / ${0.04 + r() * 0.07})`)
    b.addColorStop(1, 'rgb(20 22 20 / 0)')
    g.fillStyle = b
    g.fillRect(x - s, y - s, s * 2, s * 2)
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() < 0.75 ? `rgb(12 14 13 / ${0.25 + r() * 0.55})` : `rgb(245 242 230 / ${0.3 + r() * 0.5})`
    g.beginPath()
    g.ellipse(r() * 512, r() * 512, 0.4 + r() * r() * 2.4, 0.4 + r() * r() * 2.4, r() * 3, 0, 7)
    g.fill()
  }
  g.lineWidth = 0.8
  for (let i = 0; i < 9; i++) {
    const [x, y] = [r() * 512, r() * 512]
    g.strokeStyle = `rgb(12 14 13 / ${0.3 + r() * 0.4})`
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40, x + (r() - 0.5) * 50, y + (r() - 0.5) * 50)
    g.stroke()
  }
  return c.toDataURL()
}

/* Gürültü: son sayının içinden çözüldüğü ham görüntü */
function noiseTile() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')
  const d = g.createImageData(96, 96)
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 120 + Math.random() * 135
    d.data[i + 3] = Math.random() * 255
  }
  g.putImageData(d, 0, 0)
  return c.toDataURL()
}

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

      // Yaşlı film: saniyede FPS kez titrer, kırpışır, tozu yer değiştirir
      el.style.setProperty('--dust', `url(${dustTile()})`)
      el.style.setProperty('--noise', `url(${noiseTile()})`)
      let age = AGE[FROM]
      let since = 0
      const r = (k) => (Math.random() - 0.5) * 2 * k * age
      const flicker = (_t, dt) => {
        since += dt
        if (since < 1000 / FPS) return
        since = 0
        // arada bir kare atlar: sayı bir an kayar ve solar
        const slip = Math.random() < 0.07 * age
        el.style.setProperty('--jx', `${r(1.6) + (slip ? r(9) : 0)}px`)
        el.style.setProperty('--jy', `${r(1.6) + (slip ? r(22) : 0)}px`)
        el.style.setProperty('--jr', `${r(0.5)}deg`)
        el.style.setProperty('--blink', slip ? 0.45 : 1)
        el.style.setProperty('--fl', 1 + r(0.07) - (Math.random() < 0.05 * age ? 0.16 : 0))
        el.style.setProperty('--dx', `${Math.random() * 512}px`)
        el.style.setProperty('--dy', `${Math.random() * 512}px`)
        el.style.setProperty('--age', age)
      }
      gsap.ticker.add(flicker)

      const tl = gsap.timeline({ onComplete: () => setGone(true) })
      timeline.current = tl

      for (let n = FROM; n >= 1; n--) {
        const at = (FROM - n) * SECONDS
        tl.call(
          () => {
            age = AGE[n]
            setCount(n)
          },
          null,
          at,
        )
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
        .to(q('.leader__sweep, .leader__cross, .leader__dust, .leader__age, .leader__latent, .leader__note'), { autoAlpha: 0, duration: 0.9, ease: 'fern' }, end)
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

      return () => gsap.ticker.remove(flicker)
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
        <span className="leader__age" />
        <span className="leader__latent" />
      </div>
      <span className="leader__perf leader__perf--l" aria-hidden="true" />
      <span className="leader__perf leader__perf--r" aria-hidden="true" />
      <span className="leader__ring" aria-hidden="true" />
      <span className="leader__digit" aria-hidden="true">
        <span key={count}>{count}</span>
      </span>
      <span className="leader__note t-mono" aria-hidden="true">
        <span key={count}>{NOTES[count]}</span>
      </span>
    </div>
  )
}
