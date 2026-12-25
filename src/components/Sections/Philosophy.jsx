import { useRef } from 'react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import SectionHead from './SectionHead'
import { BELIEFS } from '../../data/content'
import './Philosophy.css'

/* Philosophy — dört inanç, tek kadraj.
   Sahne ekrana yapışır. Her inanç ikiye bölünmüş bir cümledir: ilk yarısı
   ekranın solunda, ikinci yarısı sağında 45° açıyla durur.
   Cümleler bir vizörün kadrajında durur (.finder): çerçeve çizgileri ve ortadaki
   mercek bir kez belirir; netlik halkası scroll ile döner, köşe işaretleri ve
   artı her cümlede yeniden netler.
   Sıradaki inanca geçerken yarılar aynı yönde çıkar.
   Ölçüler Philosophy.css ile ortak: yaklaşma 70svh · durak arası 90svh · son bekleme 30svh */
const TURN = 48 // netlik halkası her inançta bu kadar derece döner
const LAST = BELIEFS.length - 1
const APPROACH = 70 / 90
const SPAN = APPROACH + LAST + 30 / 90
const STOPS = BELIEFS.map((_, i) => (APPROACH + i) / SPAN)

export default function Philosophy({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      revealHead(q)
      if (prefersReducedMotion()) return

      // Kelime maskeleri satır kırılımından bağımsızdır: ekran dönünce de doğru kalır
      const words = (el) => SplitText.create(el, { type: 'words', mask: 'words' }).words
      const tl = gsap.timeline({ paused: true })
      const marks = q('.finder__marks')
      tl.fromTo(q('.lens__scale'), { rotation: -TURN * APPROACH }, { rotation: TURN * (SPAN - APPROACH), duration: SPAN, ease: 'none' }, 0)
      tl.fromTo(q('.finder__bars, .lens'), { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power2.out' }, APPROACH - 0.7)
      q('.belief').forEach((belief, i) => {
        const a = words(belief.querySelector('.belief__half--a'))
        const b = words(belief.querySelector('.belief__half--b'))
        const at = APPROACH + i
        tl.fromTo(a, { yPercent: 115 }, { yPercent: 0, duration: 0.26, stagger: { amount: 0.12 }, ease: 'power2.out' }, at - 0.54)
          .fromTo(b, { yPercent: -115 }, { yPercent: 0, duration: 0.26, stagger: { amount: 0.12 }, ease: 'power2.out' }, at - 0.48)
        tl.fromTo(
          marks,
          { autoAlpha: 0, scale: 1.1 },
          { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out', immediateRender: i === 0 },
          at - 0.52,
        )
        // Son inanç yerinde kalır: makara cümlenin yanında belirir
        if (i < LAST)
          tl.to(marks, { autoAlpha: 0, scale: 0.96, duration: 0.2, ease: 'power2.in' }, at + 0.12).to(a, { yPercent: -115, duration: 0.2, stagger: { amount: 0.1 }, ease: 'power2.in' }, at + 0.12)
            .to(b, { yPercent: 115, duration: 0.2, stagger: { amount: 0.1 }, ease: 'power2.in' }, at + 0.16)
      })
      tl.to({}, { duration: 0 }, SPAN)

      return scrubScene({
        animation: tl,
        trigger: q('.beliefs')[0],
        start: 'top 70%',
        end: 'bottom bottom',
        // Scroll durunca en yakın inanca oturur; yaklaşırken ve çıkarken serbesttir
        snap: {
          snapTo: (p) => (p < STOPS[0] * 0.6 || p > STOPS[LAST] ? p : gsap.utils.snap(STOPS, p)),
          duration: { min: 0.3, max: 0.9 },
          delay: 0.2,
          ease: 'power2.inOut',
        },
      })
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="philosophy" className="section philosophy">
      <div className="grid">
        <SectionHead name="Philosophy" kicker="Why we make" title="What we believe." />
      </div>

      <div className="beliefs">
        <div className="beliefs__stage">
          <div className="finder" aria-hidden="true">
            <span className="finder__bars" />
            <span className="lens">
              <span className="lens__scale" />
              <span className="lens__ring" />
            </span>
            <span className="finder__marks">
              <i />
              <i />
              <i />
              <i />
              <b />
            </span>
          </div>

          <ol className="beliefs__list">
            {BELIEFS.map(([a, b], i) => (
              <li key={a} className="belief">
                <p className="belief__text">
                  <span className="belief__half belief__half--a">{a}</span>{' '}
                  <span className="belief__half belief__half--b">
                    {b}
                    {/* Contact'taki makara buradan doğar */}
                    {i === LAST && <span className="belief__end" />}
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
