import { useEffect, useState } from 'react'

const FACES = [
  '400 1em "Outfit"',
  '500 1em "Outfit"',
  '600 1em "Outfit"',
  'italic 400 1em "Instrument Serif"',
]

/* SplitText satırları doğru ölçebilsin diye fontların yüklenmesini bekler.
   Ağ yavaşsa en geç 2.5 sn sonra yine de başlar. */
export default function useFontsReady(timeout = 2500) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setReady(true)
    }
    const timer = setTimeout(finish, timeout)
    if (document.fonts?.load) {
      // Fontları açıkça iste — tarayıcı onları ilk kullanımda tembel yükler
      Promise.all(FACES.map((f) => document.fonts.load(f)))
        .then(() => document.fonts.ready)
        .then(finish, finish)
    } else finish()
    return () => clearTimeout(timer)
  }, [timeout])

  return ready
}
