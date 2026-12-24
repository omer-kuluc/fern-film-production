import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/motion'
import { revealLines, revealWordsScrub } from '../../lib/reveals'
import Lexicon from './Lexicon'

/* Home — Manifesto
   Markanın cümlesi + "fern" kelimesinin iki anlamı (Lexicon.jsx)
   + scroll'la kelime kelime aydınlanan paragraf. */
export default function Manifesto({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)

      revealLines(q('.manifesto__a')[0], { scroll: 'top 82%', stagger: 0.1 })
      revealLines(q('.manifesto__b')[0], { scroll: 'top 86%', delay: 0.25 })
      revealWordsScrub(q('.manifesto__lead')[0])
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="manifesto" className="section manifesto">
      <div className="grid">
        <h2 className="manifesto__statement t-h1">
          <span className="manifesto__a" data-reveal>
            Built in the small hours by people{' '}
          </span>
          <em className="manifesto__b" data-reveal>
            who could not let a question rest.
          </em>
        </h2>

        <Lexicon ready={ready} />

        <p className="manifesto__lead t-h3" data-reveal>
          Somewhere between a pressed fern in an old notebook and the hum of a rendering machine,
          there is a film waiting to be remembered. We pick up new tools to go looking for old feelings,
          and we stay with a frame until it feels true.
        </p>
      </div>
    </section>
  )
}
