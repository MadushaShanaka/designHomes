import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, ClipboardList, Gem, Hammer, Home, Map, Ruler, Wrench,
} from 'lucide-react'
import type { Service } from '../data/site'

/** Edge features for a jigsaw piece, clockwise from the top: 1 = knob out, -1 = socket in, 0 = flat. */
type Edges = [number, number, number, number]

/** Builds an SVG path for a square jigsaw piece of side s at (x, y). */
function piecePath(x: number, y: number, s: number, edges: Edges) {
  const corners = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]]
  const w = 0.06 * s // neck half-width
  const r = 0.12 * s // knob radius
  const h = 0.16 * s - Math.sqrt(r * r - w * w) // neck length before the round head
  const f = (n: number) => +n.toFixed(2)
  let d = `M${corners[0][0]} ${corners[0][1]}`
  edges.forEach((kind, i) => {
    const [ax, ay] = corners[i]
    const [bx, by] = corners[(i + 1) % 4]
    if (kind !== 0) {
      const dx = (bx - ax) / s, dy = (by - ay) / s // edge direction
      const nx = dy * kind, ny = -dx * kind // outward for a knob, inward for a socket
      const mx = (ax + bx) / 2, my = (ay + by) / 2
      d += ` L${f(mx - dx * w)} ${f(my - dy * w)}`
      d += ` L${f(mx - dx * w + nx * h)} ${f(my - dy * w + ny * h)}`
      d += ` A${f(r)} ${f(r)} 0 1 ${kind > 0 ? 1 : 0} ${f(mx + dx * w + nx * h)} ${f(my + dy * w + ny * h)}`
      d += ` L${f(mx + dx * w)} ${f(my + dy * w)}`
    }
    d += ` L${bx} ${by}`
  })
  return d + 'Z'
}

export const RED_PIECE = piecePath(0, 28, 100, [-1, 1, -1, -1])
export const BLUE_PIECE = piecePath(100, 28, 100, [1, 1, -1, -1])

/** The Design Homes mark: an interlocking red and blue puzzle piece. */
export function LogoMark({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 228 128" className={className} aria-hidden>
      <path d={BLUE_PIECE} fill="#1510a8" />
      <path d={RED_PIECE} fill="#f20707" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" aria-label="Design Homes, engineers and contractors" className={`flex items-center gap-3 ${light ? 'text-paper' : 'text-ink'}`}>
      <span className={`shrink-0 ${light ? 'rounded-lg bg-white px-1.5 py-1 shadow-sm' : ''}`}>
        <LogoMark className="block h-7 w-auto" />
      </span>
      <span className="leading-none" style={{ fontFamily: '"Josefin Sans", var(--font-sans)' }}>
        <span className="block whitespace-nowrap text-[1.15rem] font-light uppercase tracking-[0.22em]">Design Homes</span>
        <span className="mt-1 block whitespace-nowrap text-[0.6rem] font-light tracking-[0.18em] opacity-75">-engineers and contractors-</span>
      </span>
    </Link>
  )
}

/** Adds .in to every .reveal element inside once it scrolls into view. */
export function useReveal(deps: unknown[] = []) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

/** Section label styled like an architectural drawing sheet number. */
export function SheetLabel({ no, children, light = false }: { no: string; children: ReactNode; light?: boolean }) {
  return (
    <div className={`flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.22em] ${light ? 'text-sand' : 'text-brick'}`}>
      <span className={`grid h-7 min-w-7 place-items-center rounded-full border px-2 ${light ? 'border-sand/40' : 'border-brick/40'}`}>{no}</span>
      <span>{children}</span>
    </div>
  )
}

export function SectionHead({
  no, label, title, intro, light = false, align = 'left',
}: { no: string; label: string; title: ReactNode; intro?: ReactNode; light?: boolean; align?: 'left' | 'center' }) {
  return (
    <div className={`reveal max-w-3xl ${align === 'center' ? 'mx-auto text-center [&>div:first-child]:justify-center' : ''}`}>
      <SheetLabel no={no} light={light}>{label}</SheetLabel>
      <h2 className={`mt-5 font-display text-4xl leading-[1.05] tracking-tight md:text-[3.4rem] ${light ? 'text-paper' : 'text-ink'}`}>{title}</h2>
      {intro && <p className={`mt-5 text-lg leading-relaxed ${light ? 'text-paper/70' : 'text-muted'}`}>{intro}</p>}
    </div>
  )
}

export function Button({
  to, href, children, variant = 'brick', className = '', onClick, type,
}: {
  to?: string; href?: string; children: ReactNode; variant?: 'brick' | 'ink' | 'ghost' | 'light'
  className?: string; onClick?: () => void; type?: 'button' | 'submit'
}) {
  const styles = {
    brick: 'bg-brick text-white hover:bg-brick-2',
    ink: 'bg-ink text-paper hover:bg-ink-2',
    ghost: 'border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper',
    light: 'border border-paper/30 text-paper hover:bg-paper hover:text-ink',
  }[variant]
  const cls = `group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300 ${styles} ${className}`
  const inner = (
    <>
      {children}
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  )
  if (to) return <Link to={to} className={cls}>{inner}</Link>
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
  return <button type={type ?? 'button'} onClick={onClick} className={cls}>{inner}</button>
}

const icons = { home: Home, gem: Gem, hammer: Hammer, wrench: Wrench, clipboard: ClipboardList, ruler: Ruler, map: Map }
export function ServiceIcon({ name, className = 'h-6 w-6' }: { name: Service['icon']; className?: string }) {
  const I = icons[name]
  return <I className={className} strokeWidth={1.5} />
}

export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  )
}

export function FacebookIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.5a22 22 0 0 0-2.5-.1c-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8z" />
    </svg>
  )
}

/** Page hero for inner pages: photo + perspective blueprint floor that respond to the pointer. */
export function PageHero({ no, label, title, intro, image }: { no: string; label: string; title: ReactNode; intro: ReactNode; image: string }) {
  const ref = useParallax<HTMLElement>()
  return (
    <section ref={ref} className="relative overflow-hidden bg-ink pb-24 pt-40 text-paper [perspective:900px] md:pb-32 md:pt-52">
      <img
        src={image}
        alt=""
        className="absolute -inset-[5%] h-[110%] w-[110%] object-cover opacity-30 transition-transform duration-500 ease-out"
        style={{ transform: 'translate3d(calc(var(--mx, 0) * -22px), calc(var(--my, 0) * -14px), 0)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/30" />
      {/* Blueprint floor receding into the distance */}
      <div
        className="blueprint-floor absolute -inset-x-1/2 -bottom-[40%] h-[90%] origin-bottom"
        style={{ transform: 'rotateX(72deg) rotateZ(calc(var(--mx, 0) * 3deg))' }}
      />
      <div
        className="relative mx-auto max-w-7xl px-5 transition-transform duration-500 ease-out md:px-8"
        style={{ transform: 'translate3d(calc(var(--mx, 0) * 10px), calc(var(--my, 0) * 6px), 0)' }}
      >
        <div className="animate-rise"><SheetLabel no={no} light>{label}</SheetLabel></div>
        <h1 className="mt-6 max-w-4xl animate-rise font-display text-5xl leading-[1.02] tracking-tight [animation-delay:.1s] md:text-7xl">{title}</h1>
        <p className="mt-6 max-w-2xl animate-rise text-lg text-paper/70 [animation-delay:.2s]">{intro}</p>
      </div>
    </section>
  )
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'bg-emerald-100 text-emerald-800',
    Reserved: 'bg-amber-100 text-amber-800',
    Sold: 'bg-stone-200 text-stone-600',
    New: 'bg-brick/10 text-brick',
    Contacted: 'bg-blue-100 text-blue-800',
    Quoted: 'bg-amber-100 text-amber-800',
    Closed: 'bg-stone-200 text-stone-600',
    Published: 'bg-emerald-100 text-emerald-800',
    Draft: 'bg-stone-200 text-stone-600',
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${map[status] ?? 'bg-stone-100'}`}>{status}</span>
}

/** Card that tilts toward the pointer in 3D with a moving glare. Children with .pop-z float above it. */
export function Tilt({ children, className = '', max = 9, glare = true }: { children: ReactNode; className?: string; max?: number; glare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.classList.add('active')
    el.style.setProperty('--rx', `${(0.5 - y) * max}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * max}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const leave = () => {
    const el = ref.current!
    el.classList.remove('active')
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`tilt relative ${className}`}>
      {children}
      {glare && <span className="tilt-glare" />}
    </div>
  )
}

/** Tracks the pointer over an element and exposes it as CSS vars --mx / --my in the range -1..1. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(pointer: coarse)').matches) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5) * 2))
        el.style.setProperty('--my', String(((e.clientY - r.top) / r.height - 0.5) * 2))
      })
    }
    el.addEventListener('pointermove', onMove)
    return () => { el.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])
  return ref
}
