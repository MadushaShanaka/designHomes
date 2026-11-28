import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, KeyRound, MapPin, Maximize2, Quote, Star, Timer, X } from 'lucide-react'
import { img, projects, type OwnerFeedback, type Project } from '../data/site'
import { Button, PageHero, Tilt, useReveal } from '../components/ui'
import { QuoteCta } from './Home'

const cats = ['All', 'Residential', 'Luxury', 'Renovation', 'Commercial'] as const

export default function Projects() {
  const [cat, setCat] = useState<(typeof cats)[number]>('All')
  const list = cat === 'All' ? projects : projects.filter((p) => p.category === cat)
  const ref = useReveal([cat])
  return (
    <div ref={ref}>
      <PageHero
        no="03"
        label="Projects"
        title={<>A portfolio you can <em className="text-sand">walk through.</em></>}
        intro="Homes, villas, renovations and commercial fit-outs delivered across Colombo and the suburbs."
        image={img('1613977257363-707ba9348227', 1800)}
      />
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${cat === c ? 'bg-ink text-paper' : 'border border-line hover:border-ink'}`}>
                {c}
                <span className="ml-2 font-mono text-xs opacity-60">{c === 'All' ? projects.length : projects.filter((p) => p.category === c).length}</span>
              </button>
            ))}
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">{list.length} projects</span>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
          {list.map((p, i) => <ProjectCard key={p.slug} p={p} tall={i % 4 === 0 || i % 4 === 3} />)}
        </div>
      </section>
      <QuoteCta />
    </div>
  )
}

function ProjectCard({ p, tall }: { p: Project; tall: boolean }) {
  return (
    <Link to={`/projects/${p.slug}`} className="reveal group block">
      <Tilt className="rounded-[1.75rem]">
        <div className="overflow-hidden rounded-[1.75rem] shadow-xl shadow-ink/10">
          <img src={p.cover} alt={p.title} className={`w-full object-cover transition duration-700 group-hover:scale-105 ${tall ? 'aspect-[4/5]' : 'aspect-[4/3]'}`} />
        </div>
        <span className="pop-z absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-paper text-ink opacity-0 shadow-lg transition group-hover:opacity-100"><ArrowUpRight className="h-5 w-5" /></span>
        {p.ownerFeedback && (
          <span className="pop-z absolute bottom-5 left-5 flex items-center gap-1.5 rounded-full bg-paper/95 px-3.5 py-2 text-xs font-semibold text-ink shadow-lg backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />{p.ownerFeedback.rating.toFixed(1)} · Owner review
          </span>
        )}
      </Tilt>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl tracking-tight md:text-3xl">{p.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{p.location} · {p.area}</p>
        </div>
        <span className="shrink-0 rounded-full border border-line px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest">{p.category} · {p.year}</span>
      </div>
    </Link>
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const p = projects.find((x) => x.slug === slug)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const ref = useReveal([slug])
  if (!p) return <div className="py-48 text-center"><h1 className="font-display text-4xl">Project not found</h1><Link to="/projects" className="mt-6 inline-block text-brick">Back to projects</Link></div>

  const idx = projects.indexOf(p)
  const next = projects[(idx + 1) % projects.length]
  return (
    <div ref={ref}>
      <section className="relative h-[85svh] min-h-[560px] overflow-hidden bg-ink text-paper">
        <img src={p.cover.replace('w=1200', 'w=2000')} alt={p.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-14 md:px-8">
          <Link to="/projects" className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-paper/30 px-4 py-2 text-sm backdrop-blur transition hover:bg-paper hover:text-ink"><ArrowLeft className="h-4 w-4" />All projects</Link>
          <span className="animate-rise font-mono text-xs uppercase tracking-[0.22em] text-sand">{p.category} · {p.location}</span>
          <h1 className="mt-4 max-w-4xl animate-rise font-display text-5xl leading-none tracking-tight [animation-delay:.1s] md:text-8xl">{p.title}</h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <dl className="divide-y divide-line rounded-[1.5rem] border border-line bg-white">
            {[[MapPin, 'Location', p.location], [Maximize2, 'Floor area', p.area], [Calendar, 'Completed', p.year], [Timer, 'Duration', p.duration]].map(([I, k, v]) => {
              const Icon = I as typeof MapPin
              return (
                <div key={k as string} className="flex items-center gap-4 p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-paper text-brick"><Icon className="h-4 w-4" /></span>
                  <div><dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">{k as string}</dt><dd className="font-semibold">{v as string}</dd></div>
                </div>
              )
            })}
          </dl>
        </div>
        <div className="reveal lg:col-span-8">
          <p className="font-display text-3xl leading-snug md:text-4xl">{p.summary}</p>
          <p className="mt-6 leading-relaxed text-muted">
            Our in-house architects worked with the client from the first sketch, and the same site team carried the design through to handover. Stage-based payments, weekly progress photos and a single point of contact kept the build calm and predictable.
          </p>
          <div className="mt-8 flex flex-wrap gap-3"><Button to="/quote">Start a similar project</Button></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {p.gallery.map((g, i) => (
            <div key={g + i} className={`reveal ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
              <Tilt max={6} className="h-full rounded-[1.25rem]">
                <button onClick={() => setLightbox(i)} className="group block h-full w-full overflow-hidden rounded-[1.25rem]">
                  <img src={g} alt={`${p.title} photo ${i + 1}`} className="h-full min-h-48 w-full object-cover transition duration-700 group-hover:scale-105" />
                </button>
              </Tilt>
            </div>
          ))}
        </div>
      </section>

      {p.ownerFeedback && <OwnerFeedbackSection f={p.ownerFeedback} />}

      <Link to={`/projects/${next.slug}`} className="group relative block overflow-hidden bg-ink py-20 text-paper">
        <img src={next.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 transition duration-700 group-hover:scale-105 group-hover:opacity-30" />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-sand">Next project</span>
            <div className="mt-3 font-display text-4xl md:text-6xl">{next.title}</div>
          </div>
          <ChevronRight className="h-12 w-12 transition group-hover:translate-x-2" />
        </div>
      </Link>

      {lightbox !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 p-4" onClick={() => setLightbox(null)}>
          <button aria-label="Close" className="absolute right-5 top-5 text-paper"><X className="h-8 w-8" /></button>
          <button aria-label="Previous" className="absolute left-4 text-paper" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + p.gallery.length - 1) % p.gallery.length) }}><ChevronLeft className="h-10 w-10" /></button>
          <img src={p.gallery[lightbox].replace('w=1200', 'w=2000')} alt="" className="max-h-[85vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
          <button aria-label="Next" className="absolute right-4 text-paper" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % p.gallery.length) }}><ChevronRight className="h-10 w-10" /></button>
        </div>
      )}
    </div>
  )
}

/** Feedback from the property owner, added after the project is handed over. */
function OwnerFeedbackSection({ f }: { f: OwnerFeedback }) {
  const initials = f.name.split(' ').map((w) => w[0]).join('')
  return (
    <section className="bg-paper-2 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-brick">After handover</span>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">In the owner’s <em className="text-brick">words.</em></h2>
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-line bg-white px-4 py-2.5 text-sm">
            <KeyRound className="h-4 w-4 text-brick" />Keys handed over <span className="font-semibold">{f.handedOver}</span>
          </div>
        </div>
        <figure className="reveal relative rounded-[1.75rem] bg-white p-8 shadow-sm md:p-12 lg:col-span-8">
          <Quote className="h-10 w-10 text-brick" />
          <blockquote className="mt-6 font-display text-2xl leading-snug md:text-[2rem]">{f.quote}</blockquote>
          <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ink font-display text-lg text-paper">{initials}</span>
              <div><div className="font-semibold">{f.name}</div><div className="text-sm text-muted">{f.role}</div></div>
            </div>
            <span className="flex gap-0.5" aria-label={`${f.rating} out of 5 stars`}>
              {[...Array(5)].map((_, k) => <Star key={k} className={`h-5 w-5 ${k < f.rating ? 'fill-amber-500 text-amber-500' : 'text-ink/15'}`} />)}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
