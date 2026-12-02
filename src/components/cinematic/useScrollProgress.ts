import { useEffect, useRef, type RefObject } from 'react'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** 0..1 position of `p` inside the window [a, b]. */
export const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
export const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Calls `cb` with how far (0..1) the page has scrolled through a tall, sticky-pinned section.
 * Writes happen in a rAF so callbacks can touch the DOM directly without re-rendering React.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, cb: (p: number) => void) {
  const cbRef = useRef(cb)
  cbRef.current = cb
  useEffect(() => {
    let raf = 0
    const run = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const total = el.offsetHeight - window.innerHeight
      cbRef.current(total > 0 ? clamp(-el.getBoundingClientRect().top / total) : 0)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    run()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [ref])
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* A snapshot of the finished villa, taken from the hero canvas, reused by later sections. */
let shot: string | null = null
const subs = new Set<(s: string) => void>()
export const villaShot = {
  get: () => shot,
  set(s: string) { shot = s; subs.forEach((f) => f(s)) },
  subscribe(f: (s: string) => void) { subs.add(f); return () => { subs.delete(f) } },
}
