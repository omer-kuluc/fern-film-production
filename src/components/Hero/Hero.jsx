import { useRef } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { revealLines, revealFade } from '../../lib/reveals'
import { LOGO } from '../../data/content'
import './Hero.css'

/* Home — açılış
   Merkezde logo (sabit, hover etkisi yok), altında tek satır tanım.
   Masaüstünde cümle logonun iki yanına bölünür; mobilde altta tek parça okunur. */
export default function Hero({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const art = q('.hero__art')[0]

      if (prefersReducedMotion()) {
        gsap.set(art, { autoAlpha: 1 })
      } else {
        gsap.fromTo(
          art,
          { autoAlpha: 0, scale: 1.06 },
          { autoAlpha: 1, scale: 1, duration: DUR.l, ease: 'fernOut', clearProps: 'transform' },
        )
      }

      // Önce sol yarı, sonra sağdaki cevap
      revealLines(q('.hero__half--l')[0], { delay: 1.1, stagger: 0.12 })
      revealLines(q('.hero__half--r')[0], { delay: 1.6 })
      revealFade(q('.hero__tag'), { delay: 1.9 })

      if (prefersReducedMotion()) return

      // Scroll: logo yavaşça geride kalır ve söner
      gsap.to(q('.hero__stage'), {
        yPercent: 10,
        autoAlpha: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="top" className="hero">
      <h1 className="sr-only">Fern — AI-assisted film production house</h1>

      <div className="hero__stage">
        <div className="hero__art" data-reveal>
          <img className="hero__logo" src={LOGO} alt="Fern — Film Production House" width="1672" height="941" />
          <p className="hero__tag t-mono t-muted" data-reveal>
            AI-assisted film production house
          </p>
        </div>
      </div>

      <p className="hero__line">
        <span className="hero__half hero__half--l" data-reveal>
          Rooted in the texture of things that are{' '}
        </span>
        <em className="hero__half hero__half--r" data-reveal>
          almost forgotten.
        </em>
      </p>
    </section>
  )
}
