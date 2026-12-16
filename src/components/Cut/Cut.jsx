import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { jumpTo, lockScroll } from '../../lib/lenis'
import Slate from '../Slate/Slate'
import './Cut.css'

/* Bölüm geçişi — "cut".
   1) Yeşil perde alttan kapanır
   2) Klaket gelir; gidilecek bölümün adı üzerine yazılır
   3) Çubuk çarpar (clap) — tam o anda sayfa yeni bölüme atlar
   4) Perde yukarı kalkar
   Perde yalnızca transform ile hareket eder (clip-path her karede yeniden
   boyama ister, titreme yapar).
   Dışarıdan: ref.current.go({ id, no, label, aside }) */
const Cut = forwardRef(function Cut(_, ref) {
  const root = useRef(null)
  const busy = useRef(false)
  const [scene, setScene] = useState({ no: '01', label: 'Work', aside: '' })

  const { contextSafe } = useGSAP({ scope: root })

  const go = contextSafe((link) => {
    const target = `#${link.id}`
    if (prefersReducedMotion()) return jumpTo(target)
    if (busy.current) return
    busy.current = true

    flushSync(() => setScene(link))
    lockScroll(true)

    const el = root.current
    const q = gsap.utils.selector(el)
    const stick = q('.slate__stick')
    const slate = q('.cut__slate')

    gsap
      .timeline({
        onComplete() {
          gsap.set(el, { visibility: 'hidden' })
          busy.current = false
        },
      })
      .set(el, { visibility: 'visible', yPercent: 0 })
      .set(stick, { rotation: -26 })
      .set(q('.slate__hand'), { clipPath: 'inset(0% 100% 0% 0%)' })
      .set(q('.cut__aside'), { autoAlpha: 0 })
      // 1 — perde
      .fromTo(q('.cut__bg'), { yPercent: 101 }, { yPercent: 0, duration: 0.8, ease: 'fern' }, 0)
      // 2 — klaket + yazı
      .fromTo(
        slate,
        { autoAlpha: 0, yPercent: 24, rotation: -7, scale: 1 },
        { autoAlpha: 1, yPercent: 0, rotation: -3, duration: 0.8, ease: 'fernOut' },
        0.35,
      )
      .to(q('.slate__hand'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power1.inOut' }, 0.7)
      .to(q('.cut__aside'), { autoAlpha: 1, duration: 0.3 }, 1.1)
      // 3 — clap
      .to(stick, { rotation: 0, duration: 0.2, ease: 'power3.in' }, 1.4)
      .add(() => jumpTo(target), 1.62)
      // Perde hâlâ kapalıyken konumu bir kez daha doğrula (ölçüler yenilenmiş olabilir)
      .add(() => jumpTo(target), 1.92)
      // 4 — perde kalkar (yeni bölümün yerleşmesi için kısa bir nefes)
      .to(el, { yPercent: -101, duration: 1, ease: 'fern' }, 1.95)
      .add(() => lockScroll(false), 2.5)
  })

  useImperativeHandle(ref, () => ({ go }))

  return (
    <div ref={root} className="cut" aria-hidden="true">
      <div className="cut__bg" />
      <div className="cut__slate">
        <Slate
          fields={[
            { k: 'Prod.', v: 'Fern' },
            { k: 'Scene', v: scene.no },
            { k: 'Take', v: '1' },
          ]}
        >
          <span className="cut__title slate__hand">{scene.label}</span>
          <span className="cut__aside t-mono t-muted">{scene.aside}</span>
        </Slate>
      </div>
    </div>
  )
})

export default Cut
