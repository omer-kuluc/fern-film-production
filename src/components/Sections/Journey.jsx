import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import SectionHead from './SectionHead'
import { createFilmStrip } from './filmStrip'
import { JOURNEY } from '../../data/content'

/* Journey — sarmal film şeridi.
   Bölüm ekrana sabitlenir; scroll ile şerit döner ve yukarı akar,
   sıradaki yıl öne gelir ve arkasından ışık alır. Şeridin kendisi: filmStrip.js */
const PER = 4 // iki durak arasındaki kare sayısı
const LEAD = 6 // baştaki ve sondaki boş kareler
const LAST = (JOURNEY.length - 1) * PER

const pad = (n) => String(n).padStart(2, '0')

export default function Journey({ ready }) {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      revealHead(q)
      if (prefersReducedMotion()) return

      // Tarayıcı WebGL bağlamını geri alırsa (çok sekme, uzun süre açık kalan sayfa)
      // şerit kaybolmasın: bağlam dönünce yeniden kurulur
      const canvas = q('.reel__film')[0]
      const build = () => createFilmStrip(canvas, { items: JOURNEY, per: PER, lead: LEAD })
      let strip = build()
      const lost = (e) => e.preventDefault()
      const restored = () => {
        strip = build()
        strip?.resize()
      }
      canvas.addEventListener('webglcontextlost', lost)
      canvas.addEventListener('webglcontextrestored', restored)
      const html = document.documentElement
      let s = 0
      let last = -1

      // Zemin rengi bölüm geçişinde değiştiği için şerit her karede onu da izler
      const draw = () => strip?.render(s, getComputedStyle(html).getPropertyValue('--c-bg'))

      const off = scrubScene({
        trigger: q('.reel')[0],
        start: 'top top',
        end: () => `+=${window.innerHeight * 4}`,
        pin: true,
        // Scroll durunca en yakın durağa oturur: yıl karesi tam öne gelir
        snap: { snapTo: 1 / (JOURNEY.length - 1), duration: { min: 0.3, max: 0.9 }, delay: 0.2, ease: 'power2.inOut' },
        onRefresh: () => strip?.resize(),
        onProgress(p) {
          s = p * LAST
          const index = Math.round(s / PER)
          if (index !== last) {
            last = index
            setActive(index)
          }
        },
      })

      // Yalnızca ekrandayken çiz
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? gsap.ticker.add(draw) : gsap.ticker.remove(draw)),
      })

      return () => {
        off()
        gsap.ticker.remove(draw)
        canvas.removeEventListener('webglcontextlost', lost)
        canvas.removeEventListener('webglcontextrestored', restored)
        strip?.destroy()
      }
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="journey" className="section journey">
      <div className="grid">
        <SectionHead name="Journey" kicker="From analog to intelligence" title="Light has always wanted to travel far." />
      </div>

      <div className="reel">
        {/* Dekoratif; içerik aşağıdaki listede */}
        <canvas className="reel__film" aria-hidden="true" />

        <ol className="reel__list grid">
          {JOURNEY.map((item, i) => (
            <li key={item.year} className={`reel__entry ${i === active ? 'is-active' : ''}`}>
              <span className="reel__count t-mono">
                {pad(i + 1)} <span className="t-muted">/ {pad(JOURNEY.length)}</span>
              </span>
              <span className="reel__year-mask">
                <span className="reel__year t-display">{item.year}</span>
              </span>
              <h3 className="reel__title t-h3">{item.title}</h3>
              <p className="reel__text">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
