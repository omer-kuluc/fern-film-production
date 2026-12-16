import { useRef, useState } from 'react'
import { gsap, SplitText, useGSAP, DUR, isMobile, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import SectionHead from './SectionHead'
import Memento from './Memento'
import { HERBARIUM, HERBARIUM_COLLECTIONS, HERBARIUM_IMAGES } from '../../data/content'
import './Herbarium.css'

/* Dört koleksiyon, dört farklı geliş — her biri kendi konusunun hareketi */
const ENTER = [
  // Forgotten Objects: gömüldüğü yerden harf harf çıkar
  (el, st) => {
    const { chars } = SplitText.create(el, { type: 'words, chars', mask: 'chars', charsClass: 'plate__char' })
    return gsap.from(chars, { yPercent: 115, duration: DUR.m, stagger: 0.035, ease: 'fernOut', scrollTrigger: st })
  },
  // Visual Fragments: dağınık harfler bir araya toplanır
  (el, st) => {
    const { chars } = SplitText.create(el, { type: 'words, chars' })
    return gsap.from(chars, {
      x: (i) => (i - chars.length / 2) * 14,
      autoAlpha: 0,
      duration: DUR.m,
      stagger: { each: 0.02, from: 'center' },
      ease: 'fernOut',
      scrollTrigger: st,
    })
  },
  // Experiments: karanlık odada netleşir
  (el, st) => {
    const { chars } = SplitText.create(el, { type: 'words, chars' })
    return gsap.from(chars, {
      autoAlpha: 0,
      filter: 'blur(14px)',
      duration: DUR.m,
      stagger: { each: 0.05, from: 'random' },
      scrollTrigger: st,
    })
  },
  // References: soldan sağa okunur gibi açılır
  (el, st) =>
    gsap.fromTo(
      el,
      { clipPath: 'inset(-10% 100% -10% 0%)' },
      { clipPath: 'inset(-10% -5% -10% 0%)', duration: DUR.m * 1.1, scrollTrigger: st },
    ),
]

/* Herbarium — kurutulmuş eğreltilerin saklandığı defter.
   Dört koleksiyon geniş, kaydırılmış satırlar hâlinde; satırlar scroll ile
   birbirine ters yönde hafifçe süzülür. Adın üzerine gelince o koleksiyonun
   iki görseli satırın boş yanında açılır. Ardından kartlar dağılır (Memento.jsx). */
export default function Herbarium({ ready }) {
  const root = useRef(null)
  const [open, setOpen] = useState(null)
  const [mobile] = useState(isMobile) // mobilde görseller intro sırasında iner, hazır bekler

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      revealHead(q)

      const names = q('.plate__name')
      gsap.set(names, { autoAlpha: 1 })
      if (prefersReducedMotion()) return

      names.forEach((el, i) => ENTER[i % ENTER.length](el, { trigger: el, start: 'top 88%', once: true }))

      // Mobil: görsel ekrana girdiği anda görünür; kaydırdıkça genişleyip yerine oturur
      if (isMobile())
        q('.plate__image').forEach((el) =>
          gsap
            .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: true } })
            .fromTo(el, { clipPath: 'inset(0% 9% 0% 9%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
            .fromTo(el.firstElementChild, { scale: 1.2 }, { scale: 1 }, 0),
        )
      // Tablet: görseller satırla birlikte, alttan açılan maskeyle gelir
      else if (!window.matchMedia('(width >= 1280px) and (hover: hover) and (pointer: fine)').matches)
        q('.plate__image').forEach((el, i) =>
          gsap.fromTo(
            el,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.m, delay: (i % 2) * 0.15, clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 85%', once: true } },
          ),
        )

      const drift = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      q('.plate__drift').forEach((el, i) => {
        // Hep içeri doğru: hiçbir satır ekranın kenarından taşmaz
        const far = (i % 2 ? -1 : 1) * (i < 2 ? 7 : 5)
        drift.fromTo(el, { x: 0 }, { x: () => (far / 100) * window.innerWidth, force3D: true }, 0)
      })
      return scrubScene({ animation: drift, trigger: q('.plates')[0], start: 'top bottom', end: 'bottom top' })
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="herbarium" className="section herbarium">
      <div className="grid">
        <SectionHead
          name="Herbarium"
          kicker="Things worth remembering"
          variant="herbarium"
          title={['Kept,', 'so it isn’t lost.']}
          intro="Not our films. The things behind them: objects, fragments, tests and references, pressed between pages so we can return to them."
        />

        <ul className={`plates ${open === null ? '' : 'is-hovered'}`}>
          {HERBARIUM_COLLECTIONS.map((name, i) => (
            <li key={name} className={`plate ${open === i ? 'is-open' : ''}`}>
              <div
                className="plate__drift"
                onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
                onPointerLeave={() => setOpen(null)}
              >
                <h3 className="plate__name t-h1" data-reveal>
                  {name}
                </h3>
              </div>
              <div className="plate__images">
                {HERBARIUM_IMAGES[name].map(({ src, alt }) => (
                  <div key={src} className="plate__image">
                    <img src={src} alt={alt} loading={mobile ? 'eager' : 'lazy'} decoding={mobile ? 'sync' : 'async'} />
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Memento ready={ready} items={HERBARIUM} line="Some things are only lost until someone looks." />
    </section>
  )
}
