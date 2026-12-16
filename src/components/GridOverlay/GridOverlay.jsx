import { useEffect, useState } from 'react'

/* "G" tuşu ile 4 / 8 / 12 kolonluk grid'i gösterir. */
export default function GridOverlay() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'g' || e.key === 'G') setVisible((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!visible) return null

  return (
    <>
      <div className="grid-overlay grid" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="grid-overlay__col" />
        ))}
      </div>
      <span className="grid-overlay__badge t-mono" aria-hidden="true">
        Grid · G
      </span>
    </>
  )
}
