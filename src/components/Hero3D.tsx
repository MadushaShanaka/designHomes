import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mouse } from 'lucide-react'
import { Button, SheetLabel } from './ui'

const HouseScene = lazy(() => import('./three/HouseScene'))

const stages = [
  { at: 0.06, no: '01', t: 'Design', d: 'Our in-house architects draw every line before a single brick is laid.' },
  { at: 0.16, no: '02', t: 'Foundation', d: 'Soil-tested, engineer-approved footings and slab. The part you never see, done right.' },
  { at: 0.3, no: '03', t: 'Structure', d: 'Walls, columns and a cantilevered first floor, built to an itemised BOQ with weekly photo updates.' },
  { at: 0.52, no: '04', t: 'Finishes', d: 'Glazing, timber screens and a crisp roof line. Every detail is checked before it is signed off.' },
  { at: 0.75, no: '05', t: 'Handover', d: 'Pool filled, garden planted, lights on. Your keys, your documents, your warranty.' },
]

const intents = [
  { label: 'Buy a home', to: '/properties', note: 'Ready & luxury houses' },
  { label: 'Build on your own land', to: '/quote?service=new-construction', note: 'Design + construction' },
  { label: 'Renovate', to: '/quote?service=renovation', note: 'Colombo area' },
  { label: 'Buy land', to: '/properties?type=Land', note: 'Title-checked plots' },
]

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

export default function Hero3D() {
  const section = useRef<HTMLElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [stage, setStage] = useState(-1)
  const [wide, setWide] = useState(() => window.innerWidth >= 1024)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [gl] = useState(webglOK)

  useEffect(() => {
    if (reduced) { progress.current = 1; setStage(4); return }
    const onScroll = () => {
      const el = section.current
      if (!el) return
      const total = el.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total))
      progress.current = p
      if (intro.current) {
        const o = 1 - Math.min(1, p / 0.07)
        intro.current.style.opacity = String(o)
        intro.current.style.transform = `translateY(${-p * 600}px)`
        intro.current.style.pointerEvents = o < 0.2 ? 'none' : 'auto'
      }
      if (rail.current) rail.current.style.transform = `scaleY(${p})`
      let s = -1
      stages.forEach((st, i) => { if (p >= st.at) s = i })
      setStage((prev) => (prev === s ? prev : s))
    }
    const onResize = () => { setWide(window.innerWidth >= 1024); onScroll() }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize) }
  }, [reduced])

  const current = stages[stage]
  return (
    <>
      <section ref={section} className={`relative bg-ink ${reduced ? 'h-[100svh]' : 'h-[420svh] md:h-[480svh]'}`}>
        <div className="sticky top-0 h-[100svh] overflow-hidden text-paper">
          {gl ? (
            <Suspense fallback={<div className="blueprint-grid-dark absolute inset-0 grid place-items-center font-mono text-xs uppercase tracking-[0.3em] text-paper/40">Drafting plans…</div>}>
              <div className="absolute inset-0"><HouseScene progress={progress} shift={wide ? 4.5 : 0} /></div>
            </Suspense>
          ) : (
            <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=75" alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
          {/* Legibility gradients */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/30 to-transparent max-lg:bg-gradient-to-t max-lg:from-ink max-lg:via-ink/40" />

          {/* Intro headline */}
          <div ref={intro} className="absolute inset-x-0 bottom-0 top-0 mx-auto flex max-w-7xl flex-col justify-end px-5 pb-24 pt-32 will-change-transform md:justify-center md:px-8 md:pb-0">
            <div className="max-w-2xl">
              <div className="animate-rise"><SheetLabel no="00" light>Nugegoda · Since 2012</SheetLabel></div>
              <h1 className="mt-6 animate-rise font-display text-[2.7rem] font-light leading-[0.98] tracking-tight [animation-delay:.1s] sm:text-6xl md:text-[5.2rem]">
                Homes designed, built <em className="font-normal text-sand">& handed over</em>, every piece in its place.
              </h1>
              <p className="mt-6 max-w-lg animate-rise text-lg leading-relaxed text-paper/75 [animation-delay:.2s]">
                One team of architects, engineers and builders. Scroll to watch a home come together.
              </p>
              <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:.3s]">
                <Button to="/quote">Request a free quote</Button>
                <Button to="/projects" variant="light">See our projects</Button>
              </div>
            </div>
          </div>

          {/* Stage caption */}
          {!reduced && current && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-10 md:px-8 md:pb-14">
              <div key={current.no} className="max-w-md animate-rise rounded-3xl border border-paper/15 bg-ink/55 p-6 backdrop-blur-md md:p-7">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-sand">Stage {current.no} / 05</div>
                <h2 className="mt-3 font-display text-4xl md:text-5xl">{current.t}</h2>
                <p className="mt-3 text-paper/75">{current.d}</p>
                {stage === stages.length - 1 && (
                  <Link to="/quote" className="pointer-events-auto mt-5 inline-flex items-center gap-2 rounded-full bg-brick px-5 py-3 text-sm font-semibold text-white transition hover:bg-brick-2">
                    Start your home <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
          {/* Progress rail */}
          {!reduced && (
            <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-stretch gap-4 md:flex md:right-8">
              <ol className="flex flex-col justify-between gap-7 py-1 text-right font-mono text-[0.65rem] uppercase tracking-[0.2em]">
                {stages.map((s, i) => (
                  <li key={s.no} className={`transition-colors duration-500 ${i <= stage ? 'text-paper' : 'text-paper/35'}`}>{s.t}</li>
                ))}
              </ol>
              <div className="relative w-px bg-paper/20">
                <div ref={rail} className="absolute inset-0 origin-top bg-brick" style={{ transform: 'scaleY(0)' }} />
              </div>
            </div>
          )}

          {/* Scroll hint */}
          {!reduced && stage < 0 && (
            <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-paper/60 md:flex">
              <Mouse className="h-5 w-5 animate-bounce" />Scroll to build
            </div>
          )}
        </div>
      </section>

      {/* Intent finder band */}
      <section className="relative z-10 bg-ink pb-14 pt-4 text-paper">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-paper/60">I want to</p>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper/15 bg-paper/15 md:grid-cols-4">
            {intents.map((i) => (
              <Link key={i.label} to={i.to} className="group flex items-center justify-between gap-3 bg-ink p-4 transition hover:bg-paper hover:text-ink md:p-6">
                <span>
                  <span className="block font-display text-lg md:text-2xl">{i.label}</span>
                  <span className="text-xs text-paper/55 group-hover:text-muted">{i.note}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition group-hover:rotate-45" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
