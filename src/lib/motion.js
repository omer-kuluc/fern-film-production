import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase)

/* ScrollTrigger her ölçümden sonra tarayıcı ayarını ilk gördüğü değere ("auto")
   geri çeviriyordu; yenilemede eski konuma dönülmesinin nedeni buydu */
ScrollTrigger.clearScrollMemory('manual')

/* Hareket felsefesi: "Unfurl, never bounce."
   Eğrelti yaprağı gibi: yavaş başlar, kararlı ilerler, sakin biter. */
CustomEase.create('fern', '0.65,0.05,0.2,1')
CustomEase.create('fernOut', '0.16,1,0.3,1')

/* Oktav süreleri — her biri bir öncekinin 2 katı */
export const DUR = { xs: 0.4, s: 0.8, m: 1.6, l: 3.2 }
export const STAGGER = { tight: 0.05, base: 0.1, loose: 0.2 }

gsap.defaults({ ease: 'fern', duration: DUR.s })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { gsap, ScrollTrigger, SplitText, useGSAP }
