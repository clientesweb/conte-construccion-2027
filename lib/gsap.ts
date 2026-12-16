import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { useGSAP } from '@gsap/react'

export const MOTION = {
  easing: {
    standard: 'power3.out',
    expressive: 'power4.out',
    transition: 'power4.inOut',
    scroll: 'power3.inOut',
    soft: 'power2.out',
    linear: 'none',
  },
  duration: {
    reveal: 0.9,
    heading: 1.1,
    scroll: 1.1,
    image: 1.6,
    counter: 1.8,
  },
} as const

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP)
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export { gsap, ScrollTrigger, useGSAP }

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
