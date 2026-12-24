import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import SectionHead from './SectionHead'
import { createFilmRibbon } from './filmRibbon'
import { BELIEFS } from '../../data/content'
import './Philosophy.css'

/* Philosophy — dört inanç, tek film şeridi.
   Sahne ekrana yapışır; ortada serbestçe kıvrılan bir film şeridi iner ve
   scroll ile şerit boyunca aşağı yol alınır (şeridin kendisi: filmRibbon.js).
   Her inanç şeridin ortadan ikiye böldüğü bir cümledir: ilk yarısı solda
   aşağıdan yükselir, ikinci yarısı sağda yukarıdan iner.
   Cümleler bir vizörün kadrajında durur (.finder): çerçeve çizgileri bir kez
   belirir, köşe işaretleri ve artı her cümlede yeniden netler.
   Sıradaki inanca geçerken yarılar aynı yönde çıkar.
   Ölçüler Philosophy.css ile ortak: yaklaşma 70svh · durak arası 90svh · son bekleme 30svh */
const PACE = 0.85 // şerit sayfadan biraz yavaş akar: derinlik hissi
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
      tl.fromTo(q('.finder__bars'), { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power2.out' }, APPROACH - 0.7)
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

      const strip = createFilmRibbon(q('.beliefs__film')[0])
      const html = document.documentElement
      let cam = 0
      // Zemin rengi bölüm geçişinde değiştiği için şerit her karede onu da izler
      const draw = () => strip?.render(cam, getComputedStyle(html).getPropertyValue('--c-bg'))

      const off = scrubScene({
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
        onRefresh: () => strip?.resize(),
        onProgress(p) {
          // bir durak = 90svh kaydırma
          cam = p * SPAN * 0.9 * window.innerHeight * PACE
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
        strip?.destroy()
      }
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
          {/* Dekoratif; cümleler aşağıdaki listede */}
          <canvas className="beliefs__film" aria-hidden="true" />

          <div className="finder" aria-hidden="true">
            <span className="finder__bars" />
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
