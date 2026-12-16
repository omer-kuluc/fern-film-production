import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/motion'
import { revealHead } from '../../lib/reveals'
import SectionHead from './SectionHead'
import RackFocus from './RackFocus'
import Fan from './Fan'

/* Work — ürettiklerimiz: başlık + netlik kaydırmalı kategori listesi + dönen yelpaze */
export default function Works({ ready, onPlay }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready) return
      revealHead(gsap.utils.selector(root))
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="work" className="section works">
      <div className="grid">
        <SectionHead name="Work" kicker="The things we create" title="Stories that haven’t been seen before." />
        <RackFocus ready={ready} />
      </div>

      <Fan ready={ready} onPlay={onPlay} />
    </section>
  )
}
