/* ==========================================================================
   Animasyon kataloğu — tekrar kullanılabilir metin + maske reveal'ları.
   useGSAP içinde çağrılmalı (context temizliği otomatik olur).
   ========================================================================== */

import { gsap, SplitText, DUR, STAGGER, prefersReducedMotion } from './motion'

const show = (el) => gsap.set(el, { autoAlpha: 1 })

/* ScrollTrigger yapılandırması her split'te yeniden üretilmeli */
const makeTrigger = (el, scroll) =>
  scroll
    ? {
        trigger: el,
        start: typeof scroll === 'string' ? scroll : 'top 85%',
        toggleActions: 'play none none none',
      }
    : undefined

/** T1 — Masked line reveal: satırlar maskenin altından sırayla yükselir */
export function revealLines(el, { delay = 0, stagger = STAGGER.base, duration = DUR.m, scroll = false } = {}) {
  if (!el) return
  if (prefersReducedMotion()) return show(el)

  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      show(el)
      return gsap.from(self.lines, {
        yPercent: 115,
        duration,
        stagger,
        delay,
        ease: 'fernOut',
        scrollTrigger: makeTrigger(el, scroll),
      })
    },
  })
}

/** T2 — Developing text: bulanık ve soluk başlar, harf harf netleşir (karanlık oda) */
export function revealDevelop(el, { delay = 0, scroll = false } = {}) {
  if (!el) return
  if (prefersReducedMotion()) return show(el)

  const split = SplitText.create(el, { type: 'chars, words' })
  show(el)
  gsap.from(split.chars, {
    autoAlpha: 0,
    filter: 'blur(8px)',
    duration: DUR.m,
    stagger: { each: 0.02, from: 'random' },
    delay,
    ease: 'fern',
    scrollTrigger: makeTrigger(el, scroll),
  })
  return split
}

/** T4 — Tracking breathe: harf aralığı genişten normale daralır */
export function revealTracking(el, { from = '0.6em', delay = 0, scroll = false } = {}) {
  if (!el) return
  if (prefersReducedMotion()) return show(el)

  show(el)
  return gsap.from(el, {
    letterSpacing: from,
    autoAlpha: 0,
    duration: DUR.l,
    delay,
    ease: 'fernOut',
    scrollTrigger: makeTrigger(el, scroll),
  })
}

/** T5 — Scrub opacity: kelimeler scroll ilerledikçe %15'ten %100'e çıkar */
export function revealWordsScrub(el, { start = 'top 80%', end = 'bottom 45%' } = {}) {
  if (!el) return
  if (prefersReducedMotion()) return show(el)

  const split = SplitText.create(el, { type: 'words' })
  show(el)
  gsap.fromTo(
    split.words,
    { opacity: 0.14 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: { trigger: el, start, end, scrub: true },
    },
  )
  return split
}

/** Sade fade + dikey hareket (meta etiketler, küçük öğeler) */
export function revealFade(targets, { delay = 0, y = 12, stagger = STAGGER.base, scroll = false, trigger } = {}) {
  if (!targets) return
  if (prefersReducedMotion()) return show(targets)

  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y },
    {
      autoAlpha: 1,
      y: 0,
      duration: DUR.s,
      delay,
      stagger,
      ease: 'fernOut',
      scrollTrigger: makeTrigger(trigger || targets, scroll),
    },
  )
}

/** M2 — Letterbox: görsel ince bir anamorfik şeritten tam kareye açılır (scrub) */
export function maskLetterbox(frame, inner, { start = 'top 95%', end = 'center 55%' } = {}) {
  if (!frame) return
  if (prefersReducedMotion()) return

  const tl = gsap.timeline({
    scrollTrigger: { trigger: frame, start, end, scrub: 0.6 },
  })
  tl.fromTo(frame, { clipPath: 'inset(38% 6% 38% 6%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
  if (inner) tl.fromTo(inner, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0)
  return tl
}

/** M4 — Wipe + counter-scale: maske kayarken içerik 1.2 → 1 */
export function maskWipe(frame, inner, { direction = 'up', delay = 0, scroll = true } = {}) {
  if (!frame) return
  if (prefersReducedMotion()) return

  const from = {
    up: 'inset(100% 0% 0% 0%)',
    down: 'inset(0% 0% 100% 0%)',
    left: 'inset(0% 0% 0% 100%)',
    right: 'inset(0% 100% 0% 0%)',
  }[direction]

  const tl = gsap.timeline({ delay, scrollTrigger: makeTrigger(frame, scroll) })
  tl.fromTo(frame, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.m, ease: 'fern' }, 0)
  if (inner) tl.fromTo(inner, { scale: 1.2 }, { scale: 1, duration: DUR.m * 1.25, ease: 'fernOut' }, 0)
  return tl
}

/** Paralaks: öğe, tetikleyici ekrandan geçerken -amount → +amount % kayar (scrub) */
export function parallax(el, { trigger, amount = 5 } = {}) {
  if (!el) return
  if (prefersReducedMotion()) return

  return gsap.fromTo(
    el,
    { yPercent: -amount },
    {
      yPercent: amount,
      ease: 'none',
      scrollTrigger: { trigger: trigger || el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
}

/** Çizgi çizimi — kurgu ekranı çizgileri */
export function drawRule(targets, { delay = 0, scroll = false, trigger } = {}) {
  if (!targets) return
  if (prefersReducedMotion()) return

  return gsap.from(targets, {
    scaleX: 0,
    duration: DUR.m,
    delay,
    stagger: STAGGER.base,
    ease: 'fern',
    scrollTrigger: makeTrigger(trigger || targets, scroll),
  })
}

/* Bölüm başlığı: etiket belirir, çizgi çekilir, başlık satır satır yükselir */
export function revealHead(q) {
  revealFade(q('.head__label'), { scroll: true })
  drawRule(q('.head__rule'), { scroll: true })
  revealLines(q('.head__title')[0], { scroll: 'top 85%', stagger: 0.1 })
  // Parçalı başlık: her parça kendi satırında, sırayla yükselir
  q('.head__part').forEach((part, i) => revealLines(part, { scroll: 'top 88%', delay: i * 0.18, stagger: 0.1 }))
  const intro = q('.head__intro')
  if (intro.length) revealFade(intro, { scroll: 'top 90%' })
}
