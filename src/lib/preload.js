import { HERBARIUM_IMAGES, PROJECTS } from '../data/content'

/* Sayfadaki fotoğraflar intro geri sayarken iner ve çözülür; kullanıcı o
   bölümlere vardığında hepsi hazırdır. Referanslar bellekte tutulur. */
const sources = [
  ...Object.values(HERBARIUM_IMAGES).flat(),
  ...PROJECTS.map((project) => ({ src: project.poster })),
]
  .map((item) => item.src)
  .filter(Boolean)
const kept = []
let pending = null

/** Hepsi hazır olunca (ya da en geç `limit` ms sonra) çözülür — intro bunu bekler */
export function preloadImages(limit = 12000) {
  pending ??= Promise.race([
    Promise.allSettled(
      sources.map((src) => {
        const img = new Image()
        img.src = src
        kept.push(img)
        return img.decode()
      }),
    ),
    new Promise((resolve) => setTimeout(resolve, limit)),
  ])
  return pending
}
