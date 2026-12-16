import { useRef } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import Slate from '../Slate/Slate'
import SectionHead from './SectionHead'
import { PROCESS } from '../../data/content'

/* Process — bir fikir nasıl filme dönüşür: dört sahne, dört klaket.
   Her adım klaketin üzerine yazılır; ekrana girince çubuk çarpar.
   "Elle" ve "makineyle" satırları AI-assisted'in ne demek olduğunu somutlar.
   .step__symbol: sonradan gelecek semboller için ayrılmış alan. */
export default function Process({ ready }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      revealHead(q)

      const slates = q('.step__slate')
      if (prefersReducedMotion()) {
        gsap.set(slates, { autoAlpha: 1 })
        return
      }

      slates.forEach((slate, i) => {
        const stick = slate.querySelector('.slate__stick')
        const hand = slate.querySelector('.slate__hand')
        const rest = slate.querySelectorAll('.step__text, .step__split')

        gsap
          .timeline({
            delay: (i % 4) * 0.14,
            scrollTrigger: { trigger: slate, start: 'top 88%', once: true },
          })
          .set(stick, { rotation: -24 })
          .fromTo(slate, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: DUR.s, ease: 'fernOut' })
          // başlık elle yazılır gibi soldan sağa açılır
          .fromTo(
            hand,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power1.inOut' },
            0.25,
          )
          .fromTo(rest, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: DUR.s, stagger: 0.1, ease: 'fernOut' }, 0.5)
          // clap — sonra CSS hover'ı devralsın diye transform temizlenir
          .to(stick, { rotation: 0, duration: 0.14, ease: 'power4.in', clearProps: 'transform' }, 0.95)
          .fromTo(slate, { y: 5 }, { y: 0, duration: 0.3, ease: 'fernOut' }, 1.09)
      })
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="process" className="section process">
      <div className="grid">
        <SectionHead
          name="Process"
          kicker="From thought to film"
          variant="process"
          title={['The machine drafts.', 'We decide.']}
          intro="AI is in the room at every stage, and it never has the last word. This is where it helps, and where a person takes over."
        />

        <ol className="process__steps">
          {PROCESS.map((step) => (
            <li key={step.no} className="step">
              <div className="step__slate" data-reveal>
                <Slate
                  fields={[
                    { k: 'Scene', v: step.no },
                    { k: 'Take', v: '1' },
                    {
                      k: 'Mark',
                      v: (
                        <span className="step__symbol" aria-hidden="true">
                          Sembol
                        </span>
                      ),
                    },
                  ]}
                >
                  <h3 className="step__title slate__hand">{step.title}</h3>
                  <p className="step__text">{step.text}</p>
                  <dl className="step__split t-mono">
                    <div>
                      <dt>By hand</dt>
                      <dd>{step.hand}</dd>
                    </div>
                    <div>
                      <dt>By machine</dt>
                      <dd>{step.machine}</dd>
                    </div>
                  </dl>
                </Slate>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
