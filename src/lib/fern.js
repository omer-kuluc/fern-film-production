/* Eğrelti yaprağı — SVG yolu olarak çizilir (Manifesto sözlüğü).
   Sap aşağıdan yukarı büyür; her yan yaprak sapa bağlandığı noktadan açılır.
   Ölçü: 0–1 birim yüksek, kök (0,0), y yukarı doğru negatif. */
const N = 17
const n3 = (v) => v.toFixed(4)

const spine = (t) => [0.175 * Math.sin(t * 1.9) * t * 0.9, t]

/* Tek yaprakçık: iki eğriden oluşan mekik biçimi */
const blade = (x, y, a, length, w) => {
  const at = (u, v) => `${n3(x + u * Math.cos(a) - v * Math.sin(a))} ${n3(-(y + u * Math.sin(a) + v * Math.cos(a)))}`
  return `M${at(0, 0)}Q${at(length * 0.4, w)} ${at(length, 0)}Q${at(length * 0.4, -w)} ${at(0, 0)}Z`
}

export function buildFern() {
  const stem = `M${Array.from({ length: 41 }, (_, i) => {
    const [x, y] = spine(i / 40)
    return `${n3(x)} ${n3(-y)}`
  }).join('L')}`

  const stops = Array.from({ length: N }, (_, i) => 0.16 + 0.83 * (1 - (1 - i / (N - 1)) ** 1.25))
  const pinnae = []
  stops.forEach((t, i) => {
    const gap = i < N - 1 ? stops[i + 1] - t : 0.012
    const u0 = (t - 0.16) / 0.84
    const size = 0.36 * (1 - u0) ** 0.85 * (0.62 + 0.38 * Math.min(1, u0 * 5)) + 0.008
    for (const side of [-1, 1]) {
      const t2 = Math.min(1, t + (side > 0 ? 0.012 : 0))
      const [x, y] = spine(t2)
      const [x2, y2] = spine(Math.min(1.01, t2 + 0.01))
      let a = Math.atan2(y2 - y, x2 - x) + side * ((70 - 20 * u0) * Math.PI) / 180
      const steps = Math.max(3, Math.round(size / 0.0135))
      const seg = size / steps
      let [px, py] = [x, y]
      let d = ''
      let rib = `M${n3(px)} ${n3(-py)}`
      for (let j = 0; j < steps; j++) {
        a -= side * 0.017
        px += seg * Math.cos(a)
        py += seg * Math.sin(a)
        rib += `L${n3(px)} ${n3(-py)}`
        const u = j / steps
        const l = Math.max(0.004, gap * 0.6) * (1 - u) ** 0.55 * (0.8 + 0.2 * Math.min(1, u * 4)) + 0.002
        for (const s of [-1, 1]) d += blade(px, py, a + (s * (66 - 16 * u) * Math.PI) / 180, l, l * 0.3 + 0.001)
      }
      pinnae.push({ d, rib, origin: `${n3(x)} ${n3(-y)}` })
    }
  })
  return { stem, pinnae }
}
