import { useEffect, useRef } from 'react'
import { gsap, useGSAP, DUR, prefersReducedMotion } from '../../lib/motion'
import { lockScroll } from '../../lib/lenis'
import MediaSlot from '../MediaSlot/MediaSlot'
import { NAV_LINKS } from './links'

/* M1 — Iris: menü, butonun olduğu köşeden açılan bir kamera irisi gibi gelir.
   Kapanırken aynı timeline tersine oynar. */
export default function MobileMenu({ open, originRef, onNavigate }) {
  const root = useRef(null)
  const tl = useRef(null)
  const wasOpen = useRef(false)

  useGSAP(
    () => {
      const el = root.current
      const q = gsap.utils.selector(el)

      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'fern' } })
        .fromTo(el, { '--r': '0%' }, { '--r': '150%', duration: DUR.s * 1.5 }, 0)
        .fromTo(q('.menu__bg'), { scale: 1.25 }, { scale: 1, duration: DUR.m, ease: 'fernOut' }, 0)
        .fromTo(q('.menu__kicker'), { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s }, 0.35)
        .fromTo(
          q('.menu__label-inner'),
          { yPercent: 115 },
          { yPercent: 0, duration: DUR.m * 0.75, stagger: 0.07, ease: 'fernOut' },
          0.35,
        )
        .fromTo(q('.menu__aside'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: DUR.s, stagger: 0.07 }, 0.5)
        .fromTo(q('.menu__rule'), { scaleX: 0 }, { scaleX: 1, duration: DUR.m, stagger: 0.07 }, 0.35)
        .fromTo(
          q('[data-foot]'),
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: DUR.s, stagger: 0.06, ease: 'fernOut' },
          0.6,
        )
    },
    { scope: root },
  )

  useEffect(() => {
    const el = root.current
    const t = tl.current
    if (!el || !t) return

    // Yalnızca durum gerçekten değiştiğinde çalış (ilk render ve StrictMode tekrarı hariç)
    if (open === wasOpen.current) return
    wasOpen.current = open

    const reduced = prefersReducedMotion()

    if (open) {
      // İris merkezini butonun konumuna ayarla
      const r = originRef.current?.getBoundingClientRect()
      if (r) {
        el.style.setProperty('--ox', `${r.left + r.width / 2}px`)
        el.style.setProperty('--oy', `${r.top + r.height / 2}px`)
      }
      el.style.visibility = 'visible'
      el.removeAttribute('inert')
      lockScroll(true)
      t.eventCallback('onReverseComplete', null)
      if (reduced) t.progress(1)
      else t.timeScale(1).play()
      el.querySelector('.menu__link')?.focus({ preventScroll: true })
    } else {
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
      originRef.current?.focus({ preventScroll: true })
    }
  }, [open, originRef])

  return (
    <div
      ref={root}
      id="mobile-menu"
      className="menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      data-lenis-prevent=""
      inert=""
    >
      <div className="menu__bg" aria-hidden="true">
        <MediaSlot fill kind="image" index="②" title="Cyanotype eğrelti" ratio="9/16" note="%20 opaklık" />
      </div>

      <div className="menu__body grid">
        <p className="menu__kicker t-mono">
          Index <span className="t-muted">— 23:00 → 05:00</span>
        </p>

        <ul className="menu__list">
          {NAV_LINKS.map((link) => (
            <li key={link.id} className="menu__item">
              <a href={`#${link.id}`} className="menu__link" onClick={(e) => onNavigate(e, link.id)}>
                <span className="menu__no menu__aside t-mono">{link.no}</span>
                <span className="menu__label">
                  <span className="menu__label-inner">{link.label}</span>
                </span>
                <span className="menu__time menu__aside t-mono t-muted">{link.aside}</span>
              </a>
              <span className="menu__rule" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <div className="menu__foot">
          <p className="menu__write t-h3" data-foot>
            Write to us. <em>We&apos;re probably up.</em>
          </p>
          <a className="menu__mail t-mono" href="mailto:hello@fern.studio" data-foot>
            hello@fern.studio
          </a>
          <ul className="menu__social t-mono" data-foot>
            <li><a href="#">Instagram</a></li>
            <li><a href="#">Vimeo</a></li>
            <li><a href="#">X</a></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
