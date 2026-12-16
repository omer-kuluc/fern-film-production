import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import MediaSlot from '../MediaSlot/MediaSlot'
import { PROJECTS } from '../../data/content'
import './Fan.css'

/* Yelpaze — Work'ün dönen film çarkı.
   Dilimler bir merkezin etrafında durmadan, scroll'dan bağımsız döner.
   Dilimler ekranı kaplayan bir kemer çizer; tepeye gelen dilimin filmi
   kemerin içinde yazar (tek satır, sabit punto: ad değişince yerinden oynamaz).
   Hover → çark yavaşça durur, metin o filme geçer, önizleme oynar.
   Tıklama → film tam ekran açılır. */
const COUNT = 12 // dilim sayısı (PROJECTS sırayla tekrar eder)
const STEP = 360 / COUNT
const TURN_SECONDS = 90 // bir tam tur

/* Dilim biçimi: dış yarıçap 1, iç yarıçap INNER olan halka parçası */
const INNER = 0.62
const HALF = ((STEP / 2 - 0.35) * Math.PI) / 180
const X0 = INNER * Math.cos(HALF)
const WIDTH = 1 - X0
const HEIGHT = 2 * Math.sin(HALF)
const arc = (radius, from, to) =>
  Array.from({ length: 13 }, (_, k) => {
    const a = from + ((to - from) * k) / 12
    const x = ((radius * Math.cos(a) - X0) / WIDTH) * 100
    const y = ((radius * Math.sin(a)) / HEIGHT + 0.5) * 100
    return `${x.toFixed(2)}% ${y.toFixed(2)}%`
  })
const WEDGE = `polygon(${[...arc(1, -HALF, HALF), ...arc(INNER, HALF, -HALF)].join(',')})`

const WEDGES = Array.from({ length: COUNT }, (_, i) => ({ i, p: i % PROJECTS.length }))

export default function Fan({ ready, onPlay }) {
  const root = useRef(null)
  const spin = useRef(null)
  const inView = useRef(false)
  const [front, setFront] = useState(0) // tepedeki dilim
  const [hover, setHover] = useState(null) // üzerine gelinen dilim

  const current = hover ?? front
  const active = WEDGES[current].p

  const open = (p) => {
    const { title, duration, film, poster } = PROJECTS[p]
    onPlay({ title, duration, src: film, poster })
  }

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const wheel = q('.fan__wheel')[0]
      const reduced = prefersReducedMotion()

      if (reduced) {
        gsap.set(q('.fan__center'), { autoAlpha: 1 })
        return
      }

      let last = 0
      spin.current = gsap.to(wheel, {
        rotation: 360,
        duration: TURN_SECONDS,
        ease: 'none',
        repeat: -1,
        paused: true,
        onUpdate() {
          const turn = Number(gsap.getProperty(wheel, 'rotation'))
          const index = ((Math.round(-turn / STEP) % COUNT) + COUNT) % COUNT
          if (index !== last) {
            last = index
            setFront(index)
          }
        },
      })

      // Ekran dışındayken dönmesin
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle(self) {
          inView.current = self.isActive
          if (self.isActive) spin.current.play()
          else {
            spin.current.pause()
            root.current.querySelectorAll('video').forEach((v) => v.pause())
          }
        },
      })

      // Giriş: üst üste duran dilimler yelpaze gibi açılır
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } })
        .fromTo(wheel, { '--open': 0 }, { '--open': 1, duration: 2.2, ease: 'fern' }, 0)
        .fromTo(wheel, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.xs, ease: 'none' }, 0)
        .fromTo(q('.fan__center'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DUR.s, ease: 'fernOut' }, 0.9)

    },
    { scope: root, dependencies: [ready] },
  )

  /* Hover'da çark ani durmaz, yavaşlar */
  useEffect(() => {
    if (!spin.current) return
    const t = gsap.to(spin.current, { timeScale: hover === null ? 1 : 0, duration: 0.8, ease: 'power2.out' })
    return () => t.kill()
  }, [hover])

  /* Yalnızca etkin dilimin önizlemesi oynar */
  useEffect(() => {
    if (prefersReducedMotion()) return
    root.current?.querySelectorAll('.fan__wedge').forEach((wedge, i) => {
      const video = wedge.querySelector('video')
      if (!video) return
      if (i === current && inView.current) video.play().catch(() => {})
      else video.pause()
    })
  }, [current])

  return (
    <div ref={root} className="fan">
      {/* Fare / dokunma için; klavye ve ekran okuyucu ortadaki düğmeleri kullanır */}
      <div className="fan__stage" aria-hidden="true">
        <div className="fan__wheel">
          {WEDGES.map(({ i, p }) => {
            const project = PROJECTS[p]
            return (
              <div key={i} className={`fan__wedge ${i === current ? 'is-active' : ''}`} style={{ '--i': i }}>
                <button
                  type="button"
                  tabIndex={-1}
                  className={`fan__frame fan__frame--${p % 4}`}
                  style={{ clipPath: WEDGE }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => open(p)}
                >
                  <MediaSlot fill kind="video" index={project.slot} src={project.preview} poster={project.poster} autoPlay={false} />
                </button>
                <span className="fan__label t-mono">{project.title}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="fan__center" data-reveal>
        <ul className="fan__entries">
          {PROJECTS.map((project, p) => (
            <li key={project.id} className={`fan__entry ${p === active ? 'is-active' : ''}`} aria-hidden={p !== active}>
              <p className="fan__kind">
                {project.category}, {project.year}
              </p>
              <h3 className="fan__title">
                <span>{project.title}</span>
              </h3>
              <p className="fan__tech t-mono">
                {project.tech.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            </li>
          ))}
        </ul>

        <button type="button" className="fan__watch link t-mono" onClick={() => open(active)}>
          Watch — {PROJECTS[active].duration}
        </button>

        <div className="fan__picks t-mono">
          {PROJECTS.map((project, p) => (
            <button
              key={project.id}
              type="button"
              className={p === active ? 'is-active' : ''}
              aria-label={`Watch ${project.title}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(p)}
              onBlur={() => setHover(null)}
              onClick={() => open(p)}
            >
              {project.slot}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
