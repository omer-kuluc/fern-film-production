import { Fragment, useMemo, useRef } from 'react'
import { gsap, useGSAP, DUR, isMobile, prefersReducedMotion } from '../../lib/motion'
import { drawRule, revealFade, revealLines } from '../../lib/reveals'
import { scrubScene } from '../../lib/scrub'
import { buildFern } from '../../lib/fern'
import './Lexicon.css'

/* Sözlük — tek kelime, iki dil, iki anlam.
   Solda kelime bir bitkidir: yaprak scroll ile büyür.
   Sağda kelime bir uzaklıktır: "fern" ufka doğru küçülerek gider.
   Altında iki anlam aynı sorularla yan yana okunur. */
const ROWS = [
  { label: 'Said', en: '/fɜːn/, in English', de: '/fɛʁn/, in German' },
  { label: 'Means', en: 'A plant.', de: 'Far away.', big: true },
  {
    label: 'Found in',
    en: 'Shade, old woods, the pages of old notebooks.',
    de: (
      <>
        <i>Fernweh</i>, an ache for far places. <i>Fernsehen</i>, far-seeing: television.
      </>
    ),
  },
  { label: 'For us', en: 'What we keep.', de: 'Where we go.' },
]

/* Her yankı bir öncekinin 0.7 katı; aralarındaki yol da aynı oranda kısalır */
const ECHOES = [1, 2, 3, 4, 5, 6].map((k) => 0.7 ** k)

export default function Lexicon({ ready }) {
  const root = useRef(null)
  const { stem, pinnae } = useMemo(buildFern, [])

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const scenes = q('.lex__scenes')[0]

      drawRule(q('.lex__rule'), { scroll: 'top 88%', trigger: q('.lex__rows')[0] })
      revealFade(q('.lex__label'), { scroll: 'top 85%', trigger: q('.lex__rows')[0] })
      q('.lex__cell').forEach((cell, i) => revealLines(cell, { scroll: 'top 90%', delay: (i % 2) * 0.12 }))
      gsap.set(q('.lex__scene'), { autoAlpha: 1 })
      if (prefersReducedMotion()) return

      gsap.from(q('.lex__word > span'), {
        yPercent: 110,
        duration: DUR.m,
        stagger: 0.2,
        ease: 'fernOut',
        scrollTrigger: { trigger: scenes, start: 'top 72%', once: true },
      })

      const mobile = isMobile()
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      // Bitki: sap uzar, yan yapraklar aşağıdan yukarı açılır
      // Mobil: sap baştan durur, yapraklar daha uzun bir yolda tek tek tamamlanır
      if (!mobile) tl.fromTo(q('.lex__stem'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8 }, 0)
      q('.lex__pinna').forEach((el, i) => {
        tl.fromTo(
          el,
          { scale: 0, rotation: i % 2 ? -38 : 38, svgOrigin: el.dataset.origin },
          { scale: 1, rotation: 0, svgOrigin: el.dataset.origin, duration: 0.26, ease: 'power2.out' },
          0.1 + Math.floor(i / 2) * 0.04,
        )
      })
      // Uzaklık: yankılar kelimenin içinden çıkıp ufka doğru gider
      const far = mobile ? gsap.timeline({ paused: true, defaults: { ease: 'none' } }) : tl
      far.fromTo(q('.lex__far'), { '--far': 0 }, { '--far': 1, duration: 1, ease: 'power1.out' }, 0)

      const range = { trigger: scenes, start: 'top 78%', end: 'center 42%' }
      if (!mobile) return scrubScene({ animation: tl, ...range })

      const offs = [scrubScene({ animation: far, ...range }), scrubScene({ animation: tl, trigger: scenes, start: 'top 88%', end: 'top 8%' })]
      return () => offs.forEach((off) => off())
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <div ref={root} className="lex">
      <div className="lex__scenes" aria-hidden="true">
        <div className="lex__scene lex__scene--plant" data-reveal>
          <svg className="lex__fern" viewBox="-0.36 -1.02 0.82 1.04">
            <path className="lex__stem" d={stem} pathLength="1" />
            {pinnae.map(({ d, rib, origin }) => (
              <g key={origin + rib.slice(-14)} className="lex__pinna" data-origin={origin}>
                <path d={d} />
                <path className="lex__rib" d={rib} />
              </g>
            ))}
          </svg>
          <p className="lex__word">
            <span>fern</span>
          </p>
        </div>

        <div className="lex__scene lex__scene--far" data-reveal>
          <div className="lex__far">
            {ECHOES.map((s) => (
              <span key={s} className="lex__echo" style={{ '--s': s }}>
                fern
              </span>
            ))}
          </div>
          <p className="lex__word lex__word--de">
            <span>fern</span>
          </p>
        </div>
      </div>

      <dl className="lex__rows">
        {ROWS.map(({ label, en, de, big }) => (
          <Fragment key={label}>
            <span className="lex__rule" aria-hidden="true" />
            <dt className="lex__label" data-reveal>
              {label}
            </dt>
            <dd className={`lex__cell lex__cell--en ${big ? 'is-big' : ''}`} data-reveal>
              {en}
            </dd>
            <dd className={`lex__cell lex__cell--de ${big ? 'is-big' : ''}`} data-reveal>
              {de}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  )
}
