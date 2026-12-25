import { useEffect, useRef, useState } from 'react'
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

/* Sosyal bağlantı logoları: yazıyla aynı renkte, aynı satır yüksekliğinde */
const ICONS = {
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3ZM9.5 9.75h3.8v1.55h.05c.55-1 1.85-1.85 3.8-1.85 4 0 4.85 2.5 4.85 5.75V21h-4v-5.1c0-1.25-.05-2.8-1.75-2.8s-1.95 1.3-1.95 2.7V21h-4.8Z" />
    </svg>
  ),
}

/* Contact — son sahne.
   1) Son maddenin bitiminde film makarası sağdan küçük olarak yuvarlanır,
      scroll ile büyüyerek ortaya oturur
   2) Önünde klaket belirir ve çarpar
   3) Klaket ortadan ikiye ayrılır, sola ve sağa açılır; makaradan çıkan film
      aradan geçip aşağı akar (scroll'dan bağımsız, döngü hâlinde)
   4) İletişim bilgisi klaketin iki yarısına yazılır
   Mobil: klaket alt alta iki klakete ayrılır; makara soldan aralarına yuvarlanır ve film
   ikisinin arasından yatay akar. Metinler klaketlerin içinde, filme değmez.
   Film kareleri: data/content.js → FILM_FRAMES */
const WIDE = '(width >= 768px), (width >= 560px) and (orientation: landscape)' // Contact.css ile aynı

export default function Contact({ ready }) {
  const root = useRef(null)
  const built = useRef(false)
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)

  useEffect(() => {
    const mq = window.matchMedia(WIDE)
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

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

      // 1 — makara: Philosophy'nin son cümlesi ("…feel timeless.") oluşunca yanında belirir,
      // sahne yapışık kaldıkça orada durur; sonra aşağı yuvarlanıp büyüyerek ortaya oturur
      const middle = () => reel.offsetTop + reel.offsetHeight / 2
      const small = wide ? 0.24 : 0.5
      const birth = () => {
        const mark = document.querySelector('.belief__end')
        const film = mark?.closest('.beliefs__stage')
        // Cümle yoksa eski yol: sağ üstten, ekranın dışından
        if (!film) return { x: window.innerWidth * 0.5 + reel.offsetWidth * 0.2, y: -(middle() + window.innerHeight * 0.1) }
        const m = mark.getBoundingClientRect()
        const f = film.getBoundingClientRect()
        const track = film.parentElement.getBoundingClientRect()
        const home = section.getBoundingClientRect()
        const r = (reel.offsetWidth * small) / 2
        const gap = r * 0.45
        // Sahne yapışmayı bıraktığında cümlenin ucunun duracağı yer
        const lift = track.bottom - f.height - f.top
        const tilt = parseFloat(getComputedStyle(mark.parentElement).rotate) || 0
        const fit = (x) => Math.min(Math.max(x, r + 8), window.innerWidth - 8 - r)
        let cx
        let cy
        if (tilt) {
          // Eğik duran cümlede makara, yazının doğrultusunda cümlenin devamına oturur
          const a = (tilt * Math.PI) / 180
          const from = { x: (m.left + m.right) / 2, y: lift + (m.top + m.bottom) / 2 }
          const reach = gap + r
          // Geniş ekranda yazının doğrultusunda, cümlenin devamında durur;
          // dar ekranda oraya sığmaz: son satırın altına, yazıya dik yönde iner
          const turn = wide ? a : a + Math.PI / 2
          cx = fit(from.x + Math.cos(turn) * reach)
          cy = from.y + Math.sin(turn) * reach
        } else {
          const end = { x: m.right, y: lift + m.top + m.height / 2 }
          // Yanında yer varsa noktanın sağına, yoksa hemen altına
          const beside = end.x + gap + r * 2 <= window.innerWidth - 8
          cx = beside ? end.x + gap + r : fit((m.left + m.right) / 2)
          cy = beside ? end.y : end.y + m.height / 2 + gap + r
        }
        return { x: cx - (home.left + reel.offsetLeft + reel.offsetWidth / 2), y: cy - (home.top + middle()) }
      }
      const roll = gsap
        .timeline({ paused: true, defaults: { ease: 'none', force3D: true } })
        .fromTo(reel, { y: () => birth().y }, { y: 0, duration: 1 }, 0)
        .fromTo(reel, { x: () => birth().x }, { x: 0, duration: 1, ease: 'sine.inOut' }, 0)
        .fromTo(reel, { scale: small }, { scale: 1, duration: 1, ease: 'power1.in' }, 0)
        .fromTo(reel, { rotation: 420 }, { rotation: 0, duration: 1, ease: 'sine.out' }, 0)
      const offRoll = scrubScene({ animation: roll, trigger: stage, start: 'top 96%', end: 'top top' })

      // Bekleme: son cümle ekranda sabitken makara da yanında sabit durur.
      // Philosophy sahnesi bitişinden 30svh önce son cümleye oturur (Philosophy.css)
      const track = document.querySelector('.beliefs')
      const freelEl = q('.freel')[0]
      let offHold = () => {}
      if (track) {
        const hold = () => window.innerHeight * 0.3
        const formed = () => track.getBoundingClientRect().top + window.scrollY + track.offsetHeight - window.innerHeight - hold()
        offHold = scrubScene({
          animation: gsap.fromTo(
            reel,
            { yPercent: () => (-hold() / reel.offsetHeight) * 100 },
            { yPercent: 0, ease: 'none', paused: true },
          ),
          start: formed,
          end: () => formed() + hold(),
        })
        const appear = gsap.fromTo(freelEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'fernOut', paused: true })
        ScrollTrigger.create({
          start: () => formed() - window.innerHeight * 0.05,
          // Bitişi yok: sayfanın en altında da makara yerinde kalır
          onEnter: () => appear.play(),
          onLeaveBack: () => appear.reverse(),
        })
      }

      // 4 — metin: eşik geçilince kendi temposunda yazılır, geri gidince silinir
      const split = SplitText.create(q('.contact__line')[0], { type: 'words', mask: 'words' })
      const info = gsap
        .timeline({ paused: true })
        .set(q('.contact__info'), { autoAlpha: 1 })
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

      if (wide)
        tl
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
      else {
        // Mobil: iki klaket üst üste, tek klaket gibi çarpar; sonra biri yukarı biri aşağı gider
        const freel = q('.freel')[0]
        const disc = q('.freel__svg')[0]
        const film = q('.contact__film')[0]
        const centre = (half) => (stage.offsetHeight - half.offsetHeight) / 2 - half.offsetTop
        const both = [...sticks.l, ...sticks.r]
        const part = { duration: 1.1, ease: 'power2.inOut' }
        tl.fromTo(both, { rotation: -9 }, { rotation: 0, duration: 0.22, ease: 'power2.in' }, 0.75)
          .fromTo(halves.l, { y: () => centre(halves.l[0]) }, { y: 0, ...part }, 1.15)
          .fromTo(halves.r, { y: () => centre(halves.r[0]) }, { y: 0, ...part }, 1.15)
          .to(sticks.l, { rotation: -6, ...part }, 1.15)
          .to(sticks.r, { rotation: -4, ...part }, 1.15)
          // makara klaketlere değmeden yol alır: yukarıdan sola yuvarlanıp çıkar,
          // aralık açılınca soldan film hizasında geri gelir
          .fromTo(freel, { x: 0, y: 0, scale: 1 }, { x: () => -(stage.offsetWidth / 2 + reel.offsetWidth * 0.7), duration: 0.4, ease: 'power2.in' }, 0.85)
          .fromTo(disc, { rotation: 0 }, { rotation: -220, duration: 0.4, ease: 'power2.in' }, 0.85)
          .set(freel, { y: () => film.offsetTop + film.offsetHeight / 2 - middle(), scale: () => (film.offsetHeight * 1.04) / reel.offsetWidth }, 1.6)
          .to(freel, { x: () => film.offsetLeft - stage.offsetWidth / 2, duration: 0.5, ease: 'power2.out' }, 2)
          .to(disc, { rotation: 0, duration: 0.5, ease: 'power2.out' }, 2)
          // film makaradan sağa doğru açılır
          .fromTo(film, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power1.inOut' }, 2.2)
      }
      tl.to({}, { duration: 0.35 })

      const offScene = scrubScene({
        animation: tl,
        trigger: stage,
        start: 'top top',
        end: () => `+=${window.innerHeight * (wide ? 2.2 : 2.5)}`,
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

      // Telefon çevrildi: sahne yeniden kuruldu, başlıklar yeniden dizildikten sonra ölçüler tazelensin
      if (built.current) gsap.delayedCall(0.7, () => ScrollTrigger.refresh())
      built.current = true

      return () => {
        offRoll()
        offHold()
        offScene()
      }
    },
    { scope: root, dependencies: [ready, wide], revertOnUpdate: true },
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

        <div className="contact__info">
          <p className="contact__line">
            <span>Film history still has an empty frame. </span>
            <em>Make it yours.</em>
          </p>

          <div className="contact__side">
            <p className="contact__ask t-mono">Write to us</p>
            <RollLink className="contact__mail" href={`mailto:${CONTACT.mailto}`}>
              {CONTACT.email}
            </RollLink>
            <ul className="contact__social t-mono">
              {CONTACT.social.map((item) => (
                <li key={item.label}>
                  <RollLink
                    mono
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={item.icon ? 'contact__icon' : ''}
                    aria-label={item.icon ? item.label : undefined}
                  >
                    {item.icon ? ICONS[item.icon] : item.label}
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
