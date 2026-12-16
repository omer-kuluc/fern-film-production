/* ==========================================================================
   Titremeyen scrub — sabitlenen sahnelerin (Journey, Memento, Contact) motoru.

   Sorun: ScrollTrigger'ın scrub'ı konumu tarayıcıdan okur; tarayıcı bu değeri
   tam piksele yuvarlar. Yavaş kaydırmada sahne adım adım ilerler, bu da
   dönen / dağılan öğelerde titreme olarak görünür.
   Çözüm: sabitlemeyi ScrollTrigger yapar, ilerlemeyi ise Lenis'in kesirli
   değeri sürer; değer iki kademeli, gecikmesi sınırlı bir süzgeçten geçer.
   ========================================================================== */
import { gsap, ScrollTrigger } from './motion'
import { getLenis } from './lenis'

const TAU = 0.055 // her kademenin zaman sabiti (sn)
const scenes = new Set()
let a = null
let b = null
let maxLag = 12

const source = () => getLenis()?.scroll ?? window.scrollY

function tick(_time, dtMs) {
  const raw = source()
  // İlk kare veya bölüm atlaması: süzmeden yerine otur
  if (a === null || Math.abs(raw - b) > window.innerHeight * 0.5) a = b = raw
  else {
    const k = 1 - Math.exp(-Math.min(dtMs, 100) / 1000 / TAU)
    a += (raw - a) * k
    b += (a - b) * k
    b = Math.min(raw + maxLag, Math.max(raw - maxLag, b))
    if (Math.abs(raw - b) < 0.005) a = b = raw
  }
  scenes.forEach((scene) => scene.run(b))
}

/** Sahne kur. vars: ScrollTrigger ayarları (scrub / animation hariç).
    animation: duraklatılmış timeline · onProgress(p): her yeni ilerlemede
    Temizlik fonksiyonu döndürür — useGSAP içinden `return` edilmeli. */
export function scrubScene({ animation, onProgress, onRefresh, ...vars }) {
  let last = -1
  const apply = (p) => {
    last = p
    animation?.progress(p)
    onProgress?.(p)
  }

  const st = ScrollTrigger.create({
    ...vars,
    onRefresh(self) {
      // Ekran ölçüsü değişti: fonksiyonla verilen değerler yeniden hesaplanır
      if (animation) animation.progress(0, true).invalidate()
      onRefresh?.(self)
      apply(Math.max(0, last))
    },
  })
  animation?.pause()

  const scene = {
    run(y) {
      const p = gsap.utils.clamp(0, 1, (y - st.start) / (st.end - st.start || 1))
      if (p !== last) apply(p)
    },
  }

  if (!scenes.size) {
    // Dokunmatikte kaydırma olayları seyrek gelir: biraz daha pay bırak
    maxLag = window.matchMedia('(pointer: coarse)').matches ? 48 : 12
    a = null
    gsap.ticker.add(tick)
  }
  scenes.add(scene)

  return () => {
    scenes.delete(scene)
    if (!scenes.size) gsap.ticker.remove(tick)
  }
}
