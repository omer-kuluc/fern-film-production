import { useRef, useState } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { PROJECTS, WORK_CATEGORIES } from '../../data/content'
import './RackFocus.css'

/* Netlik kaydırma (rack focus) — vizör.
   Kadraj ince bir artıyla dört alana bölünür. Dururken dördü de eşit: hiçbiri
   öne çıkmaz. Fare bir alana girince netlik oraya çekilir; alan genişler,
   diğer üçü bulanıklaşır ve fare çıkana kadar öyle kalır. */
export default function RackFocus({ ready }) {
  const root = useRef(null)
  const [hover, setHover] = useState(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      gsap.set(q('[data-reveal]'), { autoAlpha: 1 })
      if (prefersReducedMotion()) return

      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 72%', once: true } })
      tl.from(q('.focus__axis--x'), { scaleX: 0, duration: DUR.m }, 0)
        .from(q('.focus__axis--y'), { scaleY: 0, duration: DUR.m }, 0)
        .from(q('.focus__word > span'), { yPercent: 115, duration: DUR.m, stagger: 0.07, ease: 'fernOut' }, 0.15)
        .from(q('.focus__films'), { autoAlpha: 0, duration: DUR.s, stagger: 0.1, clearProps: 'all' }, 0.9)
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <div ref={root} className="focus">
      <ul className="focus__list" data-reveal data-hover={hover ?? undefined} onPointerLeave={() => setHover(null)}>
        {WORK_CATEGORIES.map((name, i) => (
          <li
            key={name}
            className={`focus__field ${hover === null ? '' : i === hover ? 'is-sharp' : 'is-soft'}`}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
          >
            <div className="focus__lens">
              <h3 className="focus__name t-h1">
                {name.split(' ').map((word) => (
                  <span key={word} className="focus__word">
                    <span>{word} </span>
                  </span>
                ))}
              </h3>
              <p className="focus__films">
                {PROJECTS.filter((p) => p.category === name).map((f) => (
                  <span key={f.id}>
                    {f.title}, {f.year}
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
        <li className="focus__axis focus__axis--x" aria-hidden="true" />
        <li className="focus__axis focus__axis--y" aria-hidden="true" />
      </ul>
    </div>
  )
}
