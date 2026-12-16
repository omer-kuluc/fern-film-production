import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion'
import { scrubScene } from '../../lib/scrub'
import MediaSlot from '../MediaSlot/MediaSlot'
import './Memento.css'

/* Memento — dağılan hatıra kartları.
   Bölüm sabitlenir; ortadaki deste scroll ile açılır, kartlar ekranın farklı
   yerlerine gider ve her biri yerine otururken "banyo olur" (karanlıktan çıkar).
   Boşalan ortada tek bir cümle kalır.

   Konumlar sahnenin ortasından, sahne genişliği / yüksekliğinin yüzdesi: [x, y, açı] */
const WIDE = [
  [-38, -22, -7],
  [-17, -31, 4],
  [11, -29, -3],
  [36, -25, 8],
  [-33, 25, 5],
  [-11, 30, -5],
  [17, 27, 6],
  [39, 21, -4],
]
/* Dikey telefon: dört kart cümlenin üstünde, dört kart altında; orta bant boş kalır */
const NARROW = [
  [-27, -36, -6],
  [18, -37, 5],
  [-12, -17.5, 4],
  [31, -18, -5],
  [-31, 21, 5],
  [13, 22, -4],
  [-14, 39.5, -6],
  [29, 40, 6],
]
/* Yatay telefon: ekran alçak, kartlar üst ve alt kenara çekilir */
const LOW = WIDE.map(([x, y, r]) => [x, Math.sign(y) * 32, r])

const layout = () => (window.innerWidth >= 768 ? WIDE : window.innerHeight > window.innerWidth ? NARROW : LOW)

/* Destede hover: kart öne atlamaz, dağılacağı yöne doğru desteden çekilir */
const slideOut = (i) => {
  const [x, y] = WIDE[i % WIDE.length]
  const d = Math.hypot(x, y)
  return { '--hx': `${(x / d) * 46}%`, '--hy': `${(y / d) * 34}%` }
}

export default function Memento({ ready, items, line }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      const stage = root.current
      const q = gsap.utils.selector(root)
      const cards = q('.memo')
      const spot = (i) => layout()[i % WIDE.length]

      // force3D: kart bütün yol boyunca aynı katmanda kalır, yazısı yeniden çizilmez
      gsap.set(cards, { xPercent: -50, yPercent: -50, force3D: true })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        paused: true,
      })

      cards.forEach((card, i) => {
        const at = 0.1 + i * 0.16
        tl.fromTo(
          card,
          { x: (i % 3) * 5 - 5, y: i * -2, rotation: ((i * 37) % 17) - 8, scale: 1.3 },
          {
            x: () => (spot(i)[0] / 100) * stage.offsetWidth,
            y: () => (spot(i)[1] / 100) * stage.offsetHeight,
            rotation: () => spot(i)[2],
            scale: 1,
            force3D: true,
            duration: 1,
            ease: 'power2.inOut',
          },
          at,
        )
        tl.fromTo(card.querySelector('.memo__dark'), { opacity: 0.85 }, { opacity: 0, duration: 0.7 }, at + 0.35)
      })

      // Boşalan ortada cümle kelime kelime yükselir
      tl.fromTo(
        q('.memento__word > span'),
        { yPercent: 115 },
        { yPercent: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' },
        1.15,
      )
      // Son nefes: kartlar farklı hızlarda hafifçe süzülür
      cards.forEach((card, i) => {
        tl.to(card, { y: () => (spot(i)[1] / 100) * stage.offsetHeight - 8 - (i % 3) * stage.offsetHeight * 0.012, duration: 0.7 }, 2.4)
      })

      let idle
      const still = () => stage.classList.remove('is-moving')
      const off = scrubScene({
        animation: tl,
        trigger: stage,
        start: 'top top',
        end: () => `+=${window.innerHeight * 1.9}`,
        pin: true,
        onProgress(p) {
          stage.classList.toggle('is-deck', p < 0.03)
          // Kartlar yer değiştirirken imlecin altından geçenler hover almasın
          if (p > 0 && p < 1) stage.classList.add('is-moving')
          clearTimeout(idle)
          idle = setTimeout(still, 140)
        },
      })
      return () => {
        clearTimeout(idle)
        off()
      }
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <div ref={root} className="memento">
      <p className="memento__line">
        {line.split(' ').map((word, i) => (
          <span key={i} className="memento__word">
            <span>{word}&nbsp;</span>
          </span>
        ))}
      </p>

      {items.map((item, i) => (
        <div key={item.no} className="memo" style={{ zIndex: items.length - i, ...slideOut(i) }}>
          <figure className="memo__card">
            <div className="memo__frame">
              <MediaSlot kind="image" index={item.no} ratio="1/1" src={item.src} alt={item.name} />
              <span className="memo__dark" aria-hidden="true" />
            </div>
            <figcaption className="memo__label">
              <span className="memo__name">{item.name}</span>
              <span className="memo__no t-mono">
                {item.no} · {item.collection}
              </span>
            </figcaption>
          </figure>
        </div>
      ))}
    </div>
  )
}
