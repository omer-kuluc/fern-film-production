import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { scrubScene } from '../../lib/scrub'
import MediaSlot from '../MediaSlot/MediaSlot'
import RollLink from '../RollLink/RollLink'
import FilmReel from './FilmReel'
import { CONTACT, FILM_FRAMES } from '../../data/content'
import './Contact.css'

/* Klaketin üst satırı: yarı başına iki kutu */
const BOARD = {
  l: [
    ['Prod.', 'Fern'],
    ['Scene', '05'],
  ],
  r: [
    ['Roll', 'Yours'],
    ['Take', '1'],
  ],
}

/* Contact — son sahne.
   1) Son maddenin bitiminde film makarası sağdan küçük olarak yuvarlanır,
      scroll ile büyüyerek ortaya oturur
   2) Önünde klaket belirir ve çarpar
   3) Klaket ortadan ikiye ayrılır, sola ve sağa açılır; makaradan çıkan film
      aradan geçip aşağı akar (scroll'dan bağımsız, döngü hâlinde)
   4) İletişim bilgisi klaketin iki yarısına yazılır (mobilde altta belirir)
   Film kareleri: data/content.js → FILM_FRAMES */
export default function Contact({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const section = root.current
      const stage = q('.contact__stage')[0]
      const reel = q('.contact__reel')[0]
      const halves = { l: q('.half--l'), r: q('.half--r') }
      const sticks = { l: q('.half--l .half__stick'), r: q('.half--r .half__stick') }

      if (prefersReducedMotion()) {
        section.classList.add('is-static')
        return
      }

      // Film ve makara yalnızca bölüm ekrandayken döner
      const spin = gsap.to(q('.freel__spin'), {
        rotation: 360,
        svgOrigin: '200 200',
        duration: 36,
        ease: 'none',
        repeat: -1,
        paused: true,
      })

      // 1 — makara: maddelerin altındaki boşluktan girer, hiçbir metnin üzerinden geçmez
      const middle = () => reel.offsetTop + reel.offsetHeight / 2
      const roll = gsap
        .timeline({ paused: true, defaults: { ease: 'none', force3D: true } })
        .fromTo(reel, { y: () => -(middle() + window.innerHeight * 0.1) }, { y: 0, duration: 1 }, 0)
        .fromTo(reel, { x: () => window.innerWidth * 0.5 + reel.offsetWidth * 0.2 }, { x: 0, duration: 1, ease: 'sine.out' }, 0)
        .fromTo(reel, { scale: 0.24 }, { scale: 1, duration: 1, ease: 'power1.in' }, 0)
        .fromTo(reel, { rotation: 420 }, { rotation: 0, duration: 1, ease: 'sine.out' }, 0)
      const offRoll = scrubScene({ animation: roll, trigger: stage, start: 'top 96%', end: 'top top' })

      // 4 — metin: eşik geçilince kendi temposunda yazılır, geri gidince silinir
      const split = SplitText.create(q('.contact__line')[0], { type: 'words', mask: 'words' })
      const info = gsap
        .timeline({ paused: true })
        .set(q('.contact__info'), { autoAlpha: 1 })
        .fromTo(q('.contact__shade'), { opacity: 0 }, { opacity: 1, duration: DUR.s, ease: 'none' }, 0)
        .fromTo(split.words, { yPercent: 115 }, { yPercent: 0, duration: DUR.s, stagger: 0.05, ease: 'fernOut' }, 0)
        .fromTo(
          q('.contact__mail'),
          { clipPath: 'inset(-10% 100% -10% 0%)' },
          { clipPath: 'inset(-10% -20% -10% 0%)', duration: 1, ease: 'fern' },
          0.35,
        )
        .fromTo(
          q('.contact__ask, .contact__social, .contact__copy'),
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: DUR.s, stagger: 0.1, ease: 'fernOut' },
          0.35,
        )

      // 2–3 — klaket ve film
      const shift = () => parseFloat(getComputedStyle(q('.contact__gauge')[0]).width)
      const OPEN_AT = 2.15

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        paused: true,
      })

      tl.fromTo(q('.contact__clap'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0)
        .fromTo(q('.contact__clap'), { yPercent: 45 }, { yPercent: 0, duration: 0.8, ease: 'power3.out' }, 0)
        // çubuklar aralık gelir, çarpar
        .fromTo(sticks.l, { rotation: -9 }, { rotation: 0, duration: 0.22, ease: 'power2.in' }, 0.75)
        .fromTo(sticks.r, { rotation: 9 }, { rotation: 0, duration: 0.22, ease: 'power2.in' }, 0.75)
        // ikiye ayrılır: iki yarı dışa, çubuklar yukarı
        .fromTo(halves.l, { x: 0 }, { x: () => -shift(), duration: 1.1, ease: 'power2.inOut' }, 1.15)
        .fromTo(halves.r, { x: 0 }, { x: () => shift(), duration: 1.1, ease: 'power2.inOut' }, 1.15)
        .to(sticks.l, { rotation: -13, duration: 1.1, ease: 'power2.inOut' }, 1.15)
        .to(sticks.r, { rotation: 13, duration: 1.1, ease: 'power2.inOut' }, 1.15)
        // film makaradan aşağı süzülür
        .fromTo(
          q('.contact__film'),
          { clipPath: 'inset(0% -10% 100% -10%)' },
          { clipPath: 'inset(0% -10% 0% -10%)', duration: 1.1, ease: 'power1.inOut' },
          1.2,
        )
        .to({}, { duration: 0.35 })

      const offScene = scrubScene({
        animation: tl,
        trigger: stage,
        start: 'top top',
        end: () => `+=${window.innerHeight * 2.2}`,
        pin: true,
        onProgress() {
          if (tl.time() >= OPEN_AT) info.timeScale(1).play()
          else info.timeScale(2).reverse()
        },
      })

      // Sabitlemeden sonra kurulmalı ki bitişi sabitleme mesafesini de kapsasın
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onToggle(self) {
          section.classList.toggle('is-live', self.isActive)
          if (self.isActive) spin.play()
          else spin.pause()
        },
      })

      return () => {
        offRoll()
        offScene()
      }
    },
    { scope: root, dependencies: [ready] },
  )

  const strip = (copy) =>
    FILM_FRAMES.map((frame, i) => (
      <li key={`${copy}-${i}`} className="film__frame">
        <MediaSlot fill kind="image" index={String(i + 1).padStart(2, '0')} src={frame.src} alt={copy ? '' : frame.alt} />
      </li>
    ))

  return (
    <footer ref={root} id="contact" className="contact" data-jump="end">
      <h2 className="sr-only">Contact</h2>

      <div className="contact__stage">
        <span className="contact__gauge" aria-hidden="true" />

        <div className="contact__film">
          <div className="film">
            <ul className="film__run">
              {strip(0)}
              {strip(1)}
            </ul>
          </div>
        </div>

        {/* Film makaranın arkasından çıkar, klaket ikisinin de önünde */}
        <div className="contact__reel" aria-hidden="true">
          <FilmReel />
        </div>

        <div className="contact__clap" aria-hidden="true">
          {['l', 'r'].map((side) => (
            <div key={side} className={`half half--${side}`}>
              <div className="half__sticks">
                <span className="half__stick" />
                <span className="half__bar" />
              </div>
              <div className="half__board">
                <dl className="half__fields t-mono">
                  {BOARD[side].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          ))}
        </div>

        <div className="contact__shade" aria-hidden="true" />

        <div className="contact__info">
          <p className="contact__line">
            <span>Film history still has an empty frame. </span>
            <em>Make it yours.</em>
          </p>

          <div className="contact__side">
            <p className="contact__ask t-mono">Write to us</p>
            <RollLink className="contact__mail" href={`mailto:${CONTACT.email}`}>
              {CONTACT.email}
            </RollLink>
            <ul className="contact__social t-mono">
              {CONTACT.social.map((item) => (
                <li key={item.label}>
                  <RollLink mono href={item.href}>
                    {item.label}
                  </RollLink>
                </li>
              ))}
            </ul>
            <p className="contact__copy t-mono">© Fern — far, but never forgotten.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
