import { useEffect, useRef } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { lockScroll } from '../../lib/lenis'
import MediaSlot from '../MediaSlot/MediaSlot'
import './ShowreelModal.css'

/* Bileşen: Showreel Modal (video oynatıcı)
   Arka planı karartır; video kadrajı ortadaki ince bir şeritten
   tam kareye açılır (letterbox). Kapanırken aynı timeline tersine oynar.
   Esc, arka plana tıklama ya da Close ile kapanır. */
export default function ShowreelModal({ open, item, onClose }) {
  const root = useRef(null)
  const tl = useRef(null)
  const videoRef = useRef(null)
  const closeRef = useRef(null)
  const wasOpen = useRef(false)
  const returnFocus = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)

      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'fern' } })
        .fromTo(q('.modal__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s }, 0)
        .fromTo(
          q('.modal__frame'),
          { clipPath: 'inset(50% 0% 50% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.m },
          0.1,
        )
        .fromTo(q('.modal__frame .media__inner'), { scale: 1.2 }, { scale: 1, duration: DUR.m, ease: 'fernOut' }, 0.1)
        .fromTo(
          q('.modal__bar > *'),
          { autoAlpha: 0, y: -8 },
          { autoAlpha: 1, y: 0, duration: DUR.s, stagger: 0.06, ease: 'fernOut' },
          0.5,
        )
    },
    { scope: root },
  )

  useEffect(() => {
    const el = root.current
    const t = tl.current
    if (!el || !t) return
    if (open === wasOpen.current) return
    wasOpen.current = open

    const reduced = prefersReducedMotion()
    const video = videoRef.current

    if (open) {
      returnFocus.current = document.activeElement
      el.style.visibility = 'visible'
      el.removeAttribute('inert')
      lockScroll(true)
      t.eventCallback('onReverseComplete', null)
      if (reduced) t.progress(1)
      else t.timeScale(1).play()
      closeRef.current?.focus({ preventScroll: true })
      if (video) {
        video.currentTime = 0
        video.play().catch(() => {})
      }
    } else {
      video?.pause()
      el.setAttribute('inert', '')
      lockScroll(false)
      const hide = () => {
        el.style.visibility = 'hidden'
      }
      // Açılış henüz ilk karesini çizmediyse geri sarılacak bir şey yok:
      // onReverseComplete tetiklenmez, doğrudan gizle
      if (reduced || t.progress() === 0) {
        t.pause(0)
        hide()
      } else {
        t.eventCallback('onReverseComplete', hide)
        t.timeScale(1.6).reverse()
      }
      returnFocus.current?.focus?.({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      ref={root}
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — video player`}
      data-lenis-prevent=""
      inert=""
    >
      <div className="modal__backdrop" onClick={onClose} />

      <div className="modal__bar grid t-mono">
        <p className="modal__title">
          {item.title} <span className="t-muted">— {item.duration}</span>
        </p>
        <button ref={closeRef} type="button" className="modal__close" onClick={onClose}>
          Close
          <span className="modal__close-icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div className="modal__stage">
        <div className="modal__frame">
          <MediaSlot
            kind="video"
            index="▶"
            title={`${item.title} — tam film`}
            ratio="16/9"
            note="sesli · kontrollü oynatıcı"
            src={item.src}
            poster={item.poster}
            autoPlay={false}
            muted={false}
            loop={false}
            controls
            videoRef={videoRef}
          />
        </div>
      </div>
    </div>
  )
}
