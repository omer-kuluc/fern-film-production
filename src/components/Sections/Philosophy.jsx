import { useRef, useState } from 'react'
import { gsap, SplitText, useGSAP, isMobile, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import SectionHead from './SectionHead'
import { BELIEFS } from '../../data/content'
import './Philosophy.css'

/* Philosophy — dört inanç, dört kısa sahne.
   Cümle ekranın ortasında durur, scroll ile kelime kelime aydınlanır.
   Cümlenin bir yarısı yanınca o yarının nesnesi kendi tarafında belirir;
   diğer yarısı yanınca karşı taraftaki nesne gelir.
   Nesneler: data/content.js → BELIEFS */
export default function Philosophy({ ready }) {
  const root = useRef(null)
  const [mobile] = useState(isMobile) // mobilde görseller intro sırasında iner, hazır bekler

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      revealHead(q)
      if (prefersReducedMotion()) return

      // Mobil: nesne cümlesinin bitmesini beklemez, onunla birlikte gelir
      const narrow = isMobile()
      const gap = narrow ? 0.85 : 1.15
      const wait = narrow ? 0 : 0.55

      const offs = q('.belief').map((belief) => {
        const clauses = [...belief.querySelectorAll('.belief__clause')]
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })

        clauses.forEach((clause, i) => {
          const words = SplitText.create(clause, { type: 'words' }).words
          const object = belief.querySelector(`.belief__object--${clause.dataset.side}`)
          const at = i * gap
          const out = clause.dataset.side === 'right' ? 1 : -1
          tl.fromTo(words, { opacity: 0.16 }, { opacity: 1, duration: 0.3, stagger: 0.5 / words.length }, at)
            // Nesne: alttan açılan maskeyle yükselir, sonra çok yavaş süzülür
            .fromTo(
              object,
              { clipPath: 'inset(100% -20% 0% -20%)' },
              { clipPath: 'inset(-20% -20% -20% -20%)', duration: 0.6, ease: 'power2.out' },
              at + wait,
            )
            .fromTo(
              object.firstElementChild,
              { yPercent: 34, rotation: out * 7, scale: 0.94 },
              { yPercent: 0, rotation: 0, scale: 1, duration: 0.75, ease: 'power2.out', force3D: true },
              at + wait,
            )
            .to(object.firstElementChild, { yPercent: -5, duration: 2.75 - at - wait - 0.75 }, at + wait + 0.75)
        })
        return scrubScene({ animation: tl, trigger: belief, start: narrow ? 'top 85%' : 'top 45%', end: 'bottom bottom' })
      })
      return () => offs.forEach((off) => off())
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="philosophy" className="section philosophy">
      <div className="grid">
        <SectionHead name="Philosophy" kicker="Why we make" title="What we believe." />
      </div>

      <ol className="beliefs">
        {BELIEFS.map((clauses) => (
          <li key={clauses[0].text} className="belief">
            <div className="belief__stage grid">
              <p className="belief__text">
                {clauses.map(({ text, side }) => (
                  <span key={text} className={`belief__clause belief__clause--${side}`} data-side={side}>
                    {text}{' '}
                  </span>
                ))}
              </p>
              {clauses.map(({ side, src, alt }) => (
                <div key={src} className={`belief__object belief__object--${side}`}>
                  <img src={src} alt={alt} loading={mobile ? 'eager' : 'lazy'} decoding={mobile ? 'sync' : 'async'} />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
