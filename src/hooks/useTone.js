import { useEffect } from 'react'
import { ScrollTrigger } from '../lib/motion'

/* Ekranın ortasına gelen bölümün tonunu <html data-tone> üzerine yazar.
   Renkler: styles/tokens.css → "Bölüm tonları". */
const TONES = [
  ['#top', 'ink'],
  ['#manifesto', 'moss'],
  ['#work', 'forest'],
  ['#journey', 'sage'],
  ['#process', 'ink'],
  ['#herbarium', 'paper'],
  ['#philosophy', 'fern'],
  ['#contact', 'sage'],
]

export default function useTone(ready) {
  useEffect(() => {
    if (!ready) return
    const html = document.documentElement
    const triggers = TONES.map(([trigger, tone]) =>
      ScrollTrigger.create({
        trigger,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) html.dataset.tone = tone
        },
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [ready])
}
