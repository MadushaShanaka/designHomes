import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { img, projects, yearsBuilding, yearsInWords } from '../../data/site'
import { BLUE_PIECE, RED_PIECE } from '../ui'
import { prefersReducedMotion, smooth, useScrollProgress, villaShot, win } from './useScrollProgress'

const LogoMark3D = lazy(() => import('../three/LogoMark3D'))

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

/** True while the element is on (or near) the screen, so its WebGL canvas only exists when needed. */
function useNearView(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '50% 0px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  return near
}

/** Flat fallback: the mark as a clip-path window (no WebGL, or while the 3D version loads). */
function LogoMask2D({ shot }: { shot: string }) {
  return (
    <svg viewBox="-2 -2 232 132" className="block h-auto w-full" role="img" aria-label="Design Homes">
      <defs>
        <clipPath id="dh-mark">
          <path d={BLUE_PIECE} />
          <path d={RED_PIECE} />
        </clipPath>
      </defs>
      <image href={shot} x="-2" y="-2" width="232" height="132" preserveAspectRatio="xMidYMid slice" clipPath="url(#dh-mark)" />
      <path d={BLUE_PIECE} fill="#1510a8" fillOpacity="0.18" stroke="#3b36ff" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
      <path d={RED_PIECE} fill="#f20707" fillOpacity="0.18" stroke="#ff3b3b" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** The finished-villa frame from the hero, with a photo fallback until it has been captured. */
function useVillaShot(fallback = img('1613490493576-7fde63acd811', 2000)) {
  const [s, setS] = useState(() => villaShot.get() ?? fallback)
  useEffect(() => villaShot.subscribe(setS), [])
  return s
}

/* ---------------- The Design Homes mark used as a window onto the house ---------------- */
export function HomeMask() {
  const section = useRef<HTMLElement>(null)
  const word = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const sub = useRef<HTMLDivElement>(null)
  const full = useRef<HTMLDivElement>(null)
  const shot = useVillaShot()
  const [reduced] = useState(prefersReducedMotion)
  const [gl] = useState(webglOK)
  const near = useNearView(section)
  const progress = useRef(0)

  useScrollProgress(section, (raw) => {
    const p = reduced ? 0.6 : raw
    progress.current = p
    const zoom = smooth(win(p, 0, 0.55))
    if (word.current) {
      // The 3D mark animates itself; the flat fallback keeps the zoom-in.
      word.current.style.transform = gl ? 'none' : `scale(${3.4 - 2.4 * zoom})`
      word.current.style.opacity = String(1 - smooth(win(p, 0.8, 0.95)))
    }
    if (mark.current) mark.current.style.opacity = String(smooth(win(p, 0.4, 0.6)) * (1 - win(p, 0.78, 0.88)))
    if (top.current) top.current.style.opacity = String(smooth(win(p, 0.35, 0.55)) * (1 - win(p, 0.78, 0.88)))
    if (sub.current) {
      const o = smooth(win(p, 0.5, 0.66)) * (1 - win(p, 0.78, 0.88))
      sub.current.style.opacity = String(o)
      sub.current.style.transform = `translateY(${(1 - o) * 24}px)`
    }
    if (full.current) {
      const o = smooth(win(p, 0.8, 0.97))
      full.current.style.opacity = String(o)
      full.current.style.transform = `scale(${1.12 - 0.12 * o})`
    }
  })

  return (
    <section ref={section} data-dark className={`relative bg-black ${reduced ? 'h-[100svh]' : 'h-[300svh]'}`}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden text-white">
        <div ref={full} className="absolute inset-0 opacity-0">
          <img src={shot} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
        </div>
        <div ref={top} className="relative font-mono text-[0.68rem] uppercase tracking-[0.35em] text-white/70 opacity-0">Built · Finished · Handed over</div>
        {gl ? (
          <div ref={word} role="img" aria-label="Design Homes" className="relative -my-4 aspect-[16/10]" style={{ width: 'min(96vw, calc(66svh * 1.6))' }}>
            {near && <Suspense fallback={null}><LogoMark3D progress={progress} shot={shot} /></Suspense>}
          </div>
        ) : (
          <div ref={word} className="relative my-6 will-change-transform" style={{ width: 'min(84vw, calc(56svh * 228 / 128))' }}>
            <LogoMask2D shot={shot} />
          </div>
        )}
        <div ref={mark} className="relative text-center uppercase opacity-0" style={{ fontFamily: '"Josefin Sans", var(--font-sans)' }}>
          <div className="text-2xl font-light tracking-[0.35em] md:text-4xl">Design Homes</div>
          <div className="mt-2 text-[0.65rem] font-light normal-case tracking-[0.25em] text-white/60 md:text-xs">-engineers and contractors-</div>
        </div>
        <div ref={sub} className="relative mt-6 font-display text-2xl italic text-white/85 opacity-0 md:text-3xl">…and then it’s yours.</div>
      </div>
    </section>
  )
}

/* ---------------- Your keys, ready + What we build gallery ---------------- */
const steps = [
  { no: '01', t: 'Brief', d: 'Tell us about the land, the budget and how you like to live.' },
  { no: '02', t: 'Design & build', d: 'Architects and builders on one contract, with weekly photo updates.' },
  { no: '03', t: 'Handover', d: 'Snag-checked, documented and under warranty. Then the keys are yours.' },
]

export function KeysGallery() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLAnchorElement | null)[]>([])
  const [reduced] = useState(prefersReducedMotion)
  const list = projects.slice(0, 7)

  useScrollProgress(section, (p) => {
    const t = track.current
    if (!t || reduced) return
    const max = Math.max(0, t.scrollWidth - window.innerWidth)
    t.style.transform = `translate3d(${-smooth(p) * max}px,0,0)`
    const mid = window.innerWidth / 2
    cards.current.forEach((c) => {
      if (!c) return
      const r = c.getBoundingClientRect()
      const off = Math.max(-1.5, Math.min(1.5, (r.left + r.width / 2 - mid) / mid))
      c.style.transform = `perspective(1400px) rotateY(${off * -16}deg) translateZ(${-Math.abs(off) * 90}px) translateY(${Math.abs(off) * 18}px)`
    })
  })

  return (
    <div data-dark className="relative bg-[#0a0a0b] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-28 md:px-8 md:pt-36">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <h2 className="cine-title font-display text-5xl font-light leading-[0.95] tracking-tight md:text-7xl lg:col-span-5">
            Your keys,<br /><em>ready.</em>
          </h2>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:col-span-7">
            {steps.map((s) => (
              <li key={s.no} className="bg-[#0a0a0b] p-6">
                <div className="font-mono text-[0.62rem] uppercase tracking-[0.25em] text-[#f2a65a]">{s.no}</div>
                <div className="mt-3 font-display text-2xl italic">{s.t}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section ref={section} className={reduced ? '' : 'h-[320svh]'}>
        <div className={`${reduced ? '' : 'sticky top-0 h-[100svh]'} flex flex-col justify-center overflow-hidden`}>
          <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-5 md:px-8">
            <h3 className="cine-title font-display text-4xl font-light tracking-tight md:text-6xl">What <em>we build.</em></h3>
            <Link to="/projects" className="hidden items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm transition hover:bg-white hover:text-black sm:inline-flex">
              All projects <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className={reduced ? 'overflow-x-auto' : ''}>
            <div ref={track} className="mt-10 flex w-max gap-6 px-5 will-change-transform md:gap-10 md:px-[12vw]">
              {list.map((p, i) => (
                <Link
                  key={p.slug}
                  ref={(el) => { cards.current[i] = el }}
                  to={`/projects/${p.slug}`}
                  className="group relative block aspect-[3/4] w-[68vw] shrink-0 overflow-hidden rounded-[1.4rem] shadow-2xl shadow-black/60 sm:w-[40vw] lg:w-[24vw]"
                >
                  <img src={p.cover} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <div className="font-display text-xl italic text-[#f2c48f]">{p.category}</div>
                    <div className="mt-1 text-lg font-semibold">{p.title}</div>
                    <div className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/60">{p.location} · {p.year}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------- Stacked full-screen panels ---------------- */
const intents = [
  { label: 'Buy a home', to: '/properties', note: 'Ready & luxury houses' },
  { label: 'Build on your land', to: '/quote?service=new-construction', note: 'Design + construction' },
  { label: 'Renovate', to: '/quote?service=renovation', note: 'Colombo area' },
  { label: 'Buy land', to: '/properties?type=Land', note: 'Title-checked plots' },
]

export function StackPanels() {
  const shot = useVillaShot()
  const stats = [['120+', 'Homes completed'], [String(yearsBuilding()), 'Years building'], ['15', 'Architects & engineers'], ['98%', 'Projects on schedule']]
  return (
    <div data-dark className="relative bg-black">
      <section className="sticky top-0 flex h-[100svh] items-center overflow-hidden text-white">
        <img src={img('1600596542815-ffad4c1539a9', 2000)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
        <div className="relative mx-auto w-full max-w-7xl px-5 md:px-8">
          <h2 className="cine-title max-w-3xl font-display text-5xl font-light leading-[0.95] tracking-tight md:text-7xl">{yearsInWords()} years.<br /><em>One standard.</em></h2>
          <div className="mt-14 grid grid-cols-2 gap-y-10 border-t border-white/20 pt-10 md:grid-cols-4">
            {stats.map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-6xl font-light tracking-tight md:text-7xl">{n}</div>
                <div className="mt-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-white/60">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sticky top-0 flex h-[100svh] flex-col justify-end overflow-hidden text-white shadow-[0_-30px_60px_rgb(0_0_0/0.5)]">
        <img src={shot} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-12 md:px-8 md:pb-16">
          <h2 className="cine-title font-display text-6xl font-light leading-[0.92] tracking-tight md:text-[7.5rem]">Start<br /><em>yours.</em></h2>
          <p className="mt-5 max-w-md text-white/75 md:text-lg">Free site visit and estimate. A real person from our team calls you back within one working day.</p>
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 md:grid-cols-4">
            {intents.map((i) => (
              <Link key={i.label} to={i.to} className="group flex items-center justify-between gap-3 bg-black/55 p-4 backdrop-blur-md transition hover:bg-white hover:text-black md:p-6">
                <span>
                  <span className="block font-display text-lg md:text-2xl">{i.label}</span>
                  <span className="text-xs text-white/55 group-hover:text-black/60">{i.note}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition group-hover:rotate-45" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
