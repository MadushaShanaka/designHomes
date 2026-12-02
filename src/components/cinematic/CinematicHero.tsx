import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowUpRight, Mouse } from 'lucide-react'
import { Link } from 'react-router-dom'
import { img, site } from '../../data/site'
import { prefersReducedMotion, smooth, useScrollProgress, win } from './useScrollProgress'

const CoastVilla = lazy(() => import('../three/CoastVilla'))

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

/* Captions that fade in and out with the build. [in, out] in hero progress. */
type Caption = { at: [number, number]; eyebrow: string; title: React.ReactNode; body: string; align?: 'left' | 'right'; cta?: boolean }
const captions: Caption[] = [
  {
    at: [-1, 0.11], eyebrow: `Design Homes · Since ${site.founded}`,
    title: <>Every home<br /><em>starts on paper.</em></>,
    body: 'Each house we build is drawn around its land, its light and the people who will live in it, before a single stone is moved.',
  },
  {
    at: [0.25, 0.42], eyebrow: '02 · Structure',
    title: <>Rooted in<br /><em>the land.</em></>,
    body: 'An engineer-approved concrete frame, poured on site and checked floor by floor.',
  },
  {
    at: [0.46, 0.61], eyebrow: '03 · Finishes', align: 'right',
    title: <>Then the light<br /><em>comes in.</em></>,
    body: 'Full-height glazing, local stone and warm timber, finished by our own crews.',
  },
  {
    at: [0.75, 0.88], eyebrow: '04 · Interiors',
    title: <>Made for<br /><em>long summers.</em></>,
    body: 'Living rooms that open straight onto the pool deck, from morning coffee to the last light.',
  },
  {
    at: [0.93, 2], eyebrow: '05 · Handover', cta: true,
    title: <>Lit up and<br /><em>lived in.</em></>,
    body: 'Keys, documents and warranty in your hands. One team from the first sketch to the last light switch.',
  },
]
const chapters = ['Drawing', 'Structure', 'Finishes', 'Interiors', 'Handover']
const chapterAt = [0, 0.24, 0.44, 0.7, 0.9]

export default function CinematicHero() {
  const section = useRef<HTMLElement>(null)
  const capRefs = useRef<(HTMLDivElement | null)[]>([])
  const bar = useRef<HTMLDivElement>(null)
  const chapRefs = useRef<(HTMLLIElement | null)[]>([])
  const hint = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [reduced] = useState(prefersReducedMotion)
  const [gl] = useState(webglOK)
  const [wide] = useState(() => window.innerWidth >= 1024)
  const [ready, setReady] = useState(false)

  useScrollProgress(section, (raw) => {
    const p = reduced ? 1 : raw
    progress.current = p
    captions.forEach((c, i) => {
      const el = capRefs.current[i]
      if (!el) return
      const o = smooth(win(p, c.at[0], c.at[0] + 0.04)) * (1 - smooth(win(p, c.at[1] - 0.04, c.at[1])))
      el.style.opacity = String(o)
      el.style.transform = `translateY(${(1 - o) * (p < c.at[0] + 0.04 ? 40 : -40)}px)`
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
      el.style.pointerEvents = o > 0.6 ? 'auto' : 'none'
    })
    if (bar.current) bar.current.style.transform = `scaleX(${p})`
    chapRefs.current.forEach((li, i) => li?.classList.toggle('opacity-100', p >= chapterAt[i]))
    if (hint.current) hint.current.style.opacity = String(1 - win(p, 0, 0.04))
  })

  return (
    <section ref={section} data-dark className={`relative bg-black ${reduced ? 'h-[100svh]' : 'h-[700svh]'}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden text-white">
        {gl ? (
          <>
            <Suspense fallback={null}>
              <div className="absolute inset-0"><CoastVilla progress={progress} shift={wide ? 4.2 : 0} onReady={() => setReady(true)} /></div>
            </Suspense>
            {/* Blueprint-blue cover until the 3D scene has drawn its first frames */}
            <div className={`blueprint-grid-dark pointer-events-none absolute inset-0 grid place-items-center bg-[#0f3a9a] font-mono text-xs uppercase tracking-[0.3em] text-white/60 transition-opacity duration-1000 ${ready ? 'opacity-0' : 'opacity-100'}`}>
              <span className={ready ? '' : 'animate-pulse'}>Drafting plans…</span>
            </div>
          </>
        ) : (
          <img src={img('1613490493576-7fde63acd811', 2000)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}

        {/* Legibility shading */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/10 to-transparent max-lg:bg-gradient-to-t max-lg:from-black/75 max-lg:via-black/15" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent" />

        {/* Captions */}
        {captions.map((c, i) => (
          <div
            key={i}
            ref={(el) => { capRefs.current[i] = el }}
            className={`absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-5 pb-28 pt-28 will-change-transform md:justify-center md:px-8 md:pb-0 ${c.align === 'right' ? 'md:items-end md:text-right' : ''}`}
            style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
          >
            <div className="cine-cap max-w-xl">
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.28em] text-white/70">{c.eyebrow}</div>
              <h2 className="cine-title mt-5 font-display text-[3rem] font-light leading-[0.95] tracking-tight sm:text-7xl md:text-[5.6rem]">{c.title}</h2>
              <p className={`mt-6 max-w-md text-base leading-relaxed text-white/75 md:text-lg ${c.align === 'right' ? 'md:ml-auto' : ''}`}>{c.body}</p>
              {c.cta && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-[#f2a65a] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white">
                    Request a free quote <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link to="/projects" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white hover:text-black">
                    See our projects
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Scroll hint */}
        {!reduced && (
          <div ref={hint} className="pointer-events-none absolute bottom-16 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-white/80">
            <Mouse className="h-5 w-5 animate-bounce" />Scroll to build
          </div>
        )}

        {/* Progress line with chapters */}
        {!reduced && (
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-6 md:px-8">
            <ol className="mb-3 hidden justify-between font-mono text-[0.6rem] uppercase tracking-[0.24em] text-white sm:flex">
              {chapters.map((c, i) => (
                <li key={c} ref={(el) => { chapRefs.current[i] = el }} className="opacity-40 transition-opacity duration-500">{String(i + 1).padStart(2, '0')} {c}</li>
              ))}
            </ol>
            <div className="h-px w-full bg-white/20">
              <div ref={bar} className="h-px origin-left bg-white" style={{ transform: 'scaleX(0)' }} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
