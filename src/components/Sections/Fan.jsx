import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import MediaSlot from '../MediaSlot/MediaSlot'
import { PROJECTS } from '../../data/content'
import './Fan.css'

/* Yelpaze — Work'ün dönen film çarkı.
   Dilimler bir merkezin etrafında durmadan, scroll'dan bağımsız döner.
   Dilimler ekranı kaplayan bir kemer çizer; tepeye gelen dilimin filmi
   kemerin içinde yazar (tek satır, sabit punto: ad değişince yerinden oynamaz).
   Tepedeki dilim hafifçe parlar. Hover → çark yavaşça durur, salon kararır,
   merkezden çıkan projektör ışığı o filmin üzerine düşer, metin o filme geçer.
   Sürükleme → çark yörüngesinde elle döner, bırakınca hızıyla akıp yavaşlar.
   Tıklama → filmin bilgi penceresi açılır (afiş + yazı). */
const COUNT = 12 // dilim sayısı (PROJECTS sırayla tekrar eder)
const STEP = 360 / COUNT
const TURN_SECONDS = 90 // bir tam tur
const SPEED = 360 / TURN_SECONDS // derece / sn
const DRAG_FROM = 6 // px: bundan kısa hareket tıklamadır
const MAX_FLING = 260 // derece / sn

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
  const drag = useRef(null) // süren sürükleme
  const released = useRef(null) // sürüklemenin bırakıldığı nokta
  const [front, setFront] = useState(0) // tepedeki dilim
  const [hover, setHover] = useState(null) // üzerine gelinen dilim
  const [hold, setHold] = useState(false) // klavye odağı düğmede: çark bekler

  const current = hover ?? front
  const active = WEDGES[current].p

  const open = (p) => onPlay(PROJECTS[p])

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const wheel = q('.fan__wheel')[0]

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

      spin.current.totalTime(TURN_SECONDS * 1000) // geriye de dönebilsin

      if (prefersReducedMotion()) {
        gsap.set(q('.fan__center'), { autoAlpha: 1 })
        return
      }

      // Ekran dışındayken dönmesin
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle(self) {
          inView.current = self.isActive
          if (self.isActive) {
            if (!drag.current?.moved) spin.current.resume()
          }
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

  /* Hover'da çark ani durmaz, yavaşlar; savrulduysa daha uzun sürer */
  const settle = (rest) => {
    const fast = Math.abs(spin.current.timeScale()) > 2
    gsap.to(spin.current, { timeScale: rest, duration: fast ? 1.8 : 0.8, ease: fast ? 'power3.out' : 'power2.out', overwrite: true })
  }

  useEffect(() => {
    if (spin.current) settle(hover === null && !hold ? 1 : 0)
  }, [hover, hold])

  const turnBy = (deg) => spin.current.totalTime(spin.current.totalTime() + deg / SPEED)

  /* ---- Sürükleme: imleç çarkın merkezine göre kaç derece döndüyse çark da o kadar döner */
  const point = (e) => {
    const c = root.current.querySelector('.fan__wheel').getBoundingClientRect()
    return { x: e.clientX - c.left, y: e.clientY - c.top, t: e.timeStamp }
  }

  const onDown = (e) => {
    if (!spin.current || e.button || !e.target.closest('.fan__frame')) return
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, last: point(e), v: 0, moved: false }
  }

  const onMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_FROM) return
      d.moved = true
      d.last = point(e)
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.classList.add('is-dragging')
      gsap.killTweensOf(spin.current)
      spin.current.pause()
      setHover(null)
      return
    }
    const a = d.last
    const b = point(e)
    const near = root.current.offsetHeight * 0.5 // merkeze yaklaşınca çark fırlamasın
    const r2 = Math.max(a.x * a.x + a.y * a.y, near * near)
    const deg = (((a.x * b.y - a.y * b.x) / r2) * 180) / Math.PI
    const dt = Math.max(b.t - a.t, 1) / 1000
    d.v += (deg / dt - d.v) * Math.min(1, dt / 0.05)
    d.last = b
    turnBy(deg)
  }

  const onUp = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.moved) return
    e.currentTarget.classList.remove('is-dragging')
    released.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    if (prefersReducedMotion()) return
    const held = e.timeStamp - d.last.t > 90 // bırakmadan önce durduysa savrulmaz
    const v = held ? 0 : gsap.utils.clamp(-MAX_FLING, MAX_FLING, d.v)
    spin.current.timeScale(v / SPEED)
    if (inView.current) spin.current.resume() // play() ters yönü sıfırlar
    settle(1)
  }

  /* Bırakınca altta kalan dilim hemen öne çıkmasın: imleç gerçekten oynayınca */
  const hoverAt = (e, i) => {
    if (e.pointerType !== 'mouse' || drag.current?.moved) return
    const r = released.current
    if (r && Math.hypot(e.clientX - r.x, e.clientY - r.y) < 16) return
    released.current = null
    setHover(i)
  }

  /* Klavye: ok tuşları çarkı bir dilim çevirir */
  const onKey = (e) => {
    const dir = { ArrowRight: -1, ArrowLeft: 1 }[e.key]
    if (!dir || !spin.current) return
    e.preventDefault()
    const now = Number(gsap.getProperty(root.current.querySelector('.fan__wheel'), 'rotation'))
    const deg = (Math.round(now / STEP) + dir) * STEP - now
    const state = { at: 0 }
    let done = 0
    gsap.to(state, {
      at: deg,
      duration: prefersReducedMotion() ? 0 : 0.6,
      ease: 'power3.out',
      onUpdate() {
        turnBy(state.at - done)
        done = state.at
      },
    })
  }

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
    <div ref={root} className={`fan ${hover !== null ? 'is-lit' : ''}`}>
      {/* Fare / dokunma için; klavye ortadaki düğmeden ok tuşlarıyla çevirir */}
      <div
        className="fan__stage"
        aria-hidden="true"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="fan__wheel">
          {WEDGES.map(({ i, p }) => {
            const project = PROJECTS[p]
            return (
              <div key={i} className={`fan__wedge ${i === current ? 'is-active' : ''}`} style={{ '--i': i }}>
                <span className="fan__beam" />
                <button
                  type="button"
                  tabIndex={-1}
                  className={`fan__frame fan__frame--${p % 4}`}
                  style={{ clipPath: WEDGE }}
                  onPointerEnter={(e) => hoverAt(e, i)}
                  onPointerMove={(e) => hoverAt(e, i)}
                  onPointerLeave={() => setHover(null)}
                  onClick={(e) => {
                    // sürüklemenin sonundaki tıklama filmi açmasın
                    if (e.timeStamp - (released.current?.t ?? -1e4) > 60) open(p)
                  }}
                >
                  <MediaSlot fill kind="video" index={project.slot} src={project.preview} poster={project.poster} autoPlay={false} />
                </button>
                <span className="fan__halo" />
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

        <button
          type="button"
          className="fan__watch roll-link"
          aria-label={`Info about ${PROJECTS[active].title}. Use the arrow keys to turn the wheel.`}
          onFocus={(e) => setHold(e.currentTarget.matches(':focus-visible'))}
          onBlur={() => setHold(false)}
          onKeyDown={onKey}
          onClick={() => open(active)}
        >
          <span className="roll">
            <span className="roll__a t-mono">Info</span>
            <span className="roll__b" aria-hidden="true">
              Info
            </span>
          </span>
        </button>
      </div>
    </div>
  )
}
