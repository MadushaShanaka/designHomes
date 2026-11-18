import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BedDouble, MapPin, Plus, Quote, ShieldCheck, Star } from 'lucide-react'
import { faqs, img, projects, properties, services, testimonials } from '../data/site'
import { Button, SectionHead, ServiceIcon, SheetLabel, StatusPill, useReveal } from '../components/ui'

const intents = [
  { label: 'Buy a home', to: '/properties', note: 'Ready & luxury houses' },
  { label: 'Build on my land', to: '/quote?service=new-construction', note: 'Design + construction' },
  { label: 'Renovate', to: '/quote?service=renovation', note: 'Colombo area' },
  { label: 'Buy land', to: '/properties?type=Land', note: 'Title-checked plots' },
]

function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-ink text-paper">
      <img src={img('1600596542815-ffad4c1539a9', 2000)} alt="Modern villa built by Design Homes" className="absolute inset-0 h-full w-full scale-105 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
      <div className="blueprint-grid-dark absolute inset-0 [mask-image:linear-gradient(to_right,black,transparent_70%)]" />

      {/* Line drawing of a house elevation, "drawn" on load */}
      <svg viewBox="0 0 400 260" className="pointer-events-none absolute right-[6%] top-[22%] hidden w-[30vw] max-w-md text-paper/50 xl:block" fill="none" stroke="currentColor" strokeWidth="1">
        <g strokeDasharray="1000" className="animate-draw">
          <path d="M20 240h360M40 240V120l120-80 120 80v120M160 40v-30M60 120h200M280 150h80v90M300 170h40v40h-40zM80 160h50v80H80zM180 150h60v50h-60zM210 150v50M180 175h60" />
        </g>
        <g className="animate-rise font-mono" fill="currentColor" stroke="none" style={{ animationDelay: '1.6s' }} fontSize="9">
          <path d="M40 252h320" stroke="currentColor" strokeWidth=".6" />
          <text x="180" y="250" textAnchor="middle">14 600</text>
          <text x="368" y="190" transform="rotate(90 368 190)">7 200</text>
        </g>
      </svg>

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pb-10 pt-36 md:px-8 md:pb-14">
        <div className="max-w-3xl">
          <div className="animate-rise"><SheetLabel no="00" light>Nugegoda · Since 2012</SheetLabel></div>
          <h1 className="mt-6 animate-rise font-display text-[2.9rem] font-light leading-[0.98] tracking-tight [animation-delay:.1s] sm:text-6xl md:text-[5.5rem]">
            Homes designed, built <em className="font-normal text-sand">& handed over</em>, every piece in its place.
          </h1>
          <p className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-paper/75 [animation-delay:.2s]">
            One team of architects, engineers and builders for your new home, your renovation or your next piece of land.
          </p>
          <div className="mt-9 flex animate-rise flex-wrap gap-3 [animation-delay:.3s]">
            <Button to="/quote">Request a free quote</Button>
            <Button to="/projects" variant="light">See our projects</Button>
          </div>
        </div>

        {/* Intent finder */}
        <div className="mt-14 animate-rise [animation-delay:.45s]">
          <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-paper/60">I want to</p>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper/15 bg-paper/15 backdrop-blur-md md:grid-cols-4">
            {intents.map((i) => (
              <Link key={i.label} to={i.to} className="group flex items-center justify-between gap-3 bg-ink/60 p-4 transition hover:bg-paper hover:text-ink md:p-5">
                <span>
                  <span className="block font-display text-lg md:text-xl">{i.label}</span>
                  <span className="text-xs text-paper/55 group-hover:text-muted">{i.note}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition group-hover:rotate-45" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const areas = ['Nugegoda', 'Maharagama', 'Kottawa', 'Battaramulla', 'Rajagiriya', 'Pelawatte', 'Thalawathugoda', 'Piliyandala', 'Dehiwala', 'Homagama', 'Kesbewa', 'Pannipitiya']
  return (
    <div className="overflow-hidden border-b border-line bg-paper-2 py-5">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl text-ink/70">
        {[...areas, ...areas].map((a, i) => (
          <span key={i} className="flex items-center gap-10">{a}<span className="h-2 w-2 rotate-45 bg-brick" /></span>
        ))}
      </div>
    </div>
  )
}

function Services() {
  const [active, setActive] = useState(0)
  const s = services[active]
  return (
    <section className="blueprint-grid relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead no="01" label="What we do" title={<>Seven services. <em className="text-brick">One</em> accountable team.</>} />
          <div className="reveal"><Button to="/services" variant="ghost">All services</Button></div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <ol className="lg:col-span-6">
            {services.map((sv, i) => (
              <li key={sv.slug} className="reveal" style={{ transitionDelay: `${i * 50}ms` }}>
                <Link
                  to={`/services#${sv.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group flex items-center gap-5 border-b border-line py-5 transition-all ${active === i ? 'pl-3' : ''}`}
                >
                  <span className={`font-mono text-xs ${active === i ? 'text-brick' : 'text-muted'}`}>{sv.no}</span>
                  <span className={`flex-1 font-display text-2xl tracking-tight transition-colors md:text-[2rem] ${active === i ? 'text-ink' : 'text-ink/45'}`}>{sv.title}</span>
                  <span className={`grid h-10 w-10 place-items-center rounded-full border transition-all ${active === i ? 'border-brick bg-brick text-white' : 'border-line text-ink/40'}`}>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="reveal lg:col-span-6">
            <div className="sticky top-28 overflow-hidden rounded-[1.75rem] bg-ink text-paper">
              <div className="relative aspect-[4/3]">
                {services.map((sv, i) => (
                  <img key={sv.slug} src={sv.image} alt={sv.title} className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${i === active ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`} />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
                <div className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-paper text-ink"><ServiceIcon name={s.icon} /></div>
              </div>
              <div className="p-7">
                <p className="text-lg text-paper/80">{s.body}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {s.points.map((p) => <span key={p} className="rounded-full border border-paper/20 px-3 py-1.5 text-xs">{p}</span>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    { t: 'Consult', d: 'Free site visit and a frank conversation about budget, land and lifestyle.' },
    { t: 'Design', d: 'Our in-house architects draw plans and 3D views until it feels like home.' },
    { t: 'Build', d: 'Itemised BOQ, stage payments and weekly photo updates from site.' },
    { t: 'Hand over', d: 'Snag-free handover, documentation and a structural warranty.' },
  ]
  return (
    <section className="relative overflow-hidden bg-ink py-24 text-paper md:py-32">
      <div className="blueprint-grid-dark absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead no="02" light label="How we work" title={<>Four pieces that <em className="text-sand">lock together.</em></>} intro="Like the pieces of our logo, every stage connects to the next. No hand-offs between strangers, no gaps where costs creep in." />
        <div className="mt-16 grid gap-4 md:grid-cols-4 md:gap-0">
          {steps.map((s, i) => (
            <div key={s.t} className="reveal relative" style={{ transitionDelay: `${i * 120}ms` }}>
              <div className={`relative h-full rounded-3xl p-7 md:rounded-none ${i % 2 ? 'bg-blueprint' : 'bg-brick'} ${i === 0 ? 'md:rounded-l-3xl' : ''} ${i === 3 ? 'md:rounded-r-3xl' : ''}`}>
                {/* puzzle knob */}
                {i < 3 && <span className={`absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 rounded-full md:block ${i % 2 ? 'bg-blueprint' : 'bg-brick'}`} />}
                <span className="font-mono text-xs text-paper/70">STEP 0{i + 1}</span>
                <h3 className="mt-10 font-display text-3xl">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/80">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured)
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead no="03" label="Selected work" title={<>Built, lived in, <em className="text-brick">loved.</em></>} />
          <div className="reveal"><Button to="/projects" variant="ghost">View all projects</Button></div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-12">
          {featured.map((p, i) => (
            <Link
              key={p.slug}
              to={`/projects/${p.slug}`}
              className={`reveal group relative overflow-hidden rounded-[1.75rem] ${i === 0 ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <img src={p.cover} alt={p.title} className={`w-full object-cover transition duration-700 group-hover:scale-105 ${i === 0 ? 'h-[420px] md:h-full' : 'h-[300px]'}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
              <div className="absolute left-5 top-5 rounded-full bg-paper/90 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-ink">{p.category} · {p.year}</div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-paper">
                <div>
                  <h3 className="font-display text-2xl md:text-3xl">{p.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-paper/70"><MapPin className="h-3.5 w-3.5" />{p.location} · {p.area}</p>
                </div>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper text-ink transition group-hover:rotate-45 group-hover:bg-brick group-hover:text-white"><ArrowUpRight className="h-5 w-5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function Stats() {
  const stats = [['120+', 'Homes completed'], ['12', 'Years building'], ['15', 'Architects & engineers'], ['98%', 'Projects on schedule']]
  return (
    <section className="border-y border-line bg-paper-2">
      <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
        {stats.map(([n, l], i) => (
          <div key={l} className={`reveal px-5 py-12 md:px-8 ${i ? 'border-l border-line' : ''} ${i === 2 ? 'max-md:border-l-0 max-md:border-t' : ''} ${i === 3 ? 'max-md:border-t' : ''}`}>
            <div className="font-display text-5xl tracking-tight text-ink md:text-6xl">{n}</div>
            <div className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ForSale() {
  const list = properties.filter((p) => p.status !== 'Sold').slice(0, 3)
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead no="04" label="For sale now" title={<>Houses & land, <em className="text-brick">ready</em> when you are.</>} />
          <div className="reveal"><Button to="/properties" variant="ghost">All listings</Button></div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {list.map((p, i) => (
            <Link key={p.id} to="/properties" className="reveal group overflow-hidden rounded-[1.5rem] border border-line bg-white transition hover:-translate-y-1 hover:shadow-xl" style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="relative h-60 overflow-hidden">
                <img src={p.image} alt={p.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute left-4 top-4"><StatusPill status={p.status} /></div>
              </div>
              <div className="p-6">
                <div className="font-mono text-[0.65rem] uppercase tracking-widest text-brick">{p.type}</div>
                <h3 className="mt-2 font-display text-2xl">{p.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{p.location}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="font-semibold">{p.price}</span>
                  <span className="flex items-center gap-1.5 text-sm text-muted">{p.beds ? <><BedDouble className="h-4 w-4" />{p.beds} beds</> : p.size}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const [i, setI] = useState(0)
  const t = testimonials[i]
  return (
    <section className="relative overflow-hidden bg-paper-2 py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead no="05" label="Client words" title={<>Trust, <em className="text-brick">built</em> one home at a time.</>} />
          <div className="reveal mt-8 flex items-center gap-2 text-sm text-muted">
            <span className="flex text-amber-500">{[...Array(5)].map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}</span>
            4.9 average from 80+ Facebook reviews
          </div>
        </div>
        <div className="reveal lg:col-span-8">
          <div className="relative rounded-[1.75rem] bg-white p-8 shadow-sm md:p-12">
            <Quote className="h-10 w-10 text-brick" />
            <p key={i} className="mt-6 animate-rise font-display text-2xl leading-snug md:text-[2rem]">{t.quote}</p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ink font-display text-lg text-paper">{t.name.split(' ').map((w) => w[0]).join('')}</span>
                <div><div className="font-semibold">{t.name}</div><div className="text-sm text-muted">{t.role}</div></div>
              </div>
              <div className="flex gap-2">
                {testimonials.map((_, k) => (
                  <button key={k} aria-label={`Testimonial ${k + 1}`} onClick={() => setI(k)} className={`h-2.5 rounded-full transition-all ${k === i ? 'w-10 bg-brick' : 'w-2.5 bg-ink/20'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Faq({ no = '06' }: { no?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead no={no} label="Good to know" title={<>Questions we hear <em className="text-brick">every week.</em></>} intro="Can’t find your answer? Call us or send a message on WhatsApp. A real person replies." />
        </div>
        <div className="lg:col-span-7">
          {faqs.map((f, i) => (
            <div key={f.q} className="reveal border-b border-line">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
                <span className="font-display text-xl md:text-2xl">{f.q}</span>
                <Plus className={`h-5 w-5 shrink-0 text-brick transition-transform ${open === i ? 'rotate-45' : ''}`} />
              </button>
              <div className={`grid transition-all duration-500 ${open === i ? 'grid-rows-[1fr] pb-6' : 'grid-rows-[0fr]'}`}>
                <p className="overflow-hidden leading-relaxed text-muted">{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function QuoteCta() {
  return (
    <section className="px-5 pb-24 md:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-brick text-white">
        <img src={img('1503387762-592deb58ef4e', 1600)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-multiply" />
        <div className="relative grid gap-10 p-8 md:grid-cols-2 md:p-16">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/75"><ShieldCheck className="h-4 w-4" /> Free · No obligation</div>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] md:text-6xl">Let’s put the first piece in place.</h2>
          </div>
          <div className="flex flex-col justify-end gap-6">
            <p className="text-lg text-white/85">Tell us about your land, your home or your idea. You’ll get an estimate and a call from our team within one working day.</p>
            <div className="flex flex-wrap gap-3">
              <Button to="/quote" variant="ink">Request a quote</Button>
              <Button to="/contact" variant="light" className="!border-white/40">Talk to us</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const ref = useReveal()
  return (
    <div ref={ref}>
      <Hero />
      <Marquee />
      <Services />
      <Process />
      <FeaturedProjects />
      <Stats />
      <ForSale />
      <Testimonials />
      <Faq />
      <QuoteCta />
    </div>
  )
}
