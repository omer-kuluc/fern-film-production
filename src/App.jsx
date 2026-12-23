import { useCallback, useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from './lib/motion'
import { initLenis, lockScroll, resetScroll } from './lib/lenis'
import useFontsReady from './hooks/useFontsReady'
import useTone from './hooks/useTone'
import { SHOWREEL } from './data/content'
import Intro from './components/Intro/Intro'
import Navbar from './components/Navbar/Navbar'
import Cut from './components/Cut/Cut'
import Hero from './components/Hero/Hero'
import Manifesto from './components/Sections/Manifesto'
import Works from './components/Sections/Works'
import Journey from './components/Sections/Journey'
import Process from './components/Sections/Process'
import Herbarium from './components/Sections/Herbarium'
import Philosophy from './components/Sections/Philosophy'
import Contact from './components/Sections/Contact'
import ShowreelModal from './components/ShowreelModal/ShowreelModal'
import GridOverlay from './components/GridOverlay/GridOverlay'
import './components/Sections/sections.css'

/* Sayfa sırası = hikâye sırası:
   Home (logo + manifesto) → Work → Journey → Process → Herbarium → Philosophy → Contact */
export default function App() {
  const fontsReady = useFontsReady()
  // Site animasyonları intro perdesi açılırken başlar
  const [introDone, setIntroDone] = useState(false)
  // Site her zaman hero'dan açılır; kaldığı yere dönmez
  const endIntro = useCallback(() => {
    resetScroll()
    setIntroDone(true)
  }, [])
  const ready = fontsReady && introDone
  // Modal kapanırken içerik kaybolmasın diye son film state'te kalır
  const [modal, setModal] = useState({ open: false, item: SHOWREEL })

  const play = useCallback((item) => setModal({ open: true, item }), [])
  const close = useCallback(() => setModal((m) => ({ ...m, open: false })), [])

  // Navbar bağlantıları klaket geçişini tetikler
  const cut = useRef(null)
  const navigate = useCallback((link) => cut.current?.go(link), [])

  useEffect(() => initLenis(), [])

  // Intro sürerken sayfa kaymasın
  useEffect(() => {
    lockScroll(!introDone)
  }, [introDone])

  // Zemin ve metin rengi bölümden bölüme geçer
  useTone(ready)

  // Fontlar yüklenince tüm ScrollTrigger ölçümlerini yenile
  useEffect(() => {
    if (ready) ScrollTrigger.refresh()
  }, [ready])

  return (
    <>
      <Intro fontsReady={fontsReady} onDone={endIntro} />
      <Navbar ready={ready} onNavigate={navigate} />
      <Cut ref={cut} />
      <main>
        <Hero ready={ready} />
        <Manifesto ready={ready} />
        <Works ready={ready} onPlay={play} />
        <Journey ready={ready} />
        <Process ready={ready} />
        <Herbarium ready={ready} />
        <Philosophy ready={ready} />
      </main>
      <Contact ready={ready} />
      <ShowreelModal open={modal.open} item={modal.item} onClose={close} />
      <div className="grain" aria-hidden="true" />
      <GridOverlay />
    </>
  )
}
