import { useRef } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import './Logo.css'

/* Navbar logosu — hero'daki logonun minisi (FERN + eğrelti dalı).
   Görsel maske olarak kullanılır: rengi metin renginden gelir,
   açık zeminli bölümlerde kendiliğinden koyulaşır. */
export default function Logo({ play = false, delay = 0 }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!play) return
      if (prefersReducedMotion()) {
        gsap.set(root.current, { autoAlpha: 1 })
        return
      }
      // Soldan sağa, dalın yönünde açılır
      gsap.fromTo(
        root.current,
        { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.m, delay, ease: 'fern' },
      )
    },
    { scope: root, dependencies: [play] },
  )

  return <span ref={root} className="logo" role="img" aria-label="Fern" data-reveal />
}
