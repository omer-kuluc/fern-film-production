import { useEffect } from 'react'
import { ScrollTrigger } from '../lib/motion'

/* Ekranın ortasına gelen bölümün tonunu <html data-tone> üzerine yazar.
   Üçüncü değer verilirse ton o noktada başlar.
   Renkler: styles/tokens.css → "Bölüm tonları". */
const TONES = [
  ['#top', 'ink'],
  ['#manifesto', 'moss'],
  ['#work', 'ink'],
  ['#journey', 'sage'],
  ['#process', 'ink'],
  ['#herbarium', 'paper'],
  ['#philosophy', 'fern'],
  ['#contact', 'fern'],
]

export default function useTone(ready) {
  useEffect(() => {
    if (!ready) return
    const html = document.documentElement
    // Aralıklar üst üste binebilir: etkin olanların sonuncusu geçerlidir
    const sync = () => {
      const on = triggers.findLastIndex((t) => t.isActive)
      if (on >= 0) html.dataset.tone = TONES[on][1]
    }
    const triggers = []
    TONES.forEach(([trigger, , start = 'top 55%']) => {
      triggers.push(ScrollTrigger.create({ trigger, start, end: 'bottom 55%', onToggle: sync }))
    })
    sync()
    return () => triggers.forEach((t) => t.kill())
  }, [ready])
}
