import { Award, ClipboardCheck, HandCoins, HardHat, Leaf, Sparkles } from 'lucide-react'
import { brand, img, partners, team, yearsBuilding } from '../data/site'
import { LogoMark, PageHero, SectionHead, Tilt, useReveal } from '../components/ui'
import { QuoteCta } from './Home'

const values = [
  { icon: Award, t: 'Prime location', d: 'Every home we develop starts with land chosen for prestige, access, neighbourhood and resale value.' },
  { icon: Sparkles, t: 'Premium quality', d: 'Architect-led design, approved materials and a dedicated finishing supervisor on every site.' },
  { icon: HandCoins, t: 'Strong resale appeal', d: 'Homes designed and built as long-term assets, with disciplined, QS-led cost control.' },
  { icon: ClipboardCheck, t: 'Peace of mind', d: 'Stage gates, quality checklists, milestone billing and full handover documentation.' },
]

const timeline = [
  ['2012', 'Founded in Nugegoda as a small renovation team.'],
  ['2015', 'First in-house architect joins; first complete design-and-build home.'],
  ['2018', 'Began developing and selling our own houses in the Colombo suburbs.'],
  ['2021', 'Added land sales and independent project management services.'],
  ['2025', '120+ homes delivered and a team of 15 architects and engineers.'],
]

export default function About() {
  const ref = useReveal()
  return (
    <div ref={ref}>
      <PageHero no="05" label="About us" title={<>We don’t just build houses. We create <em className="text-sand">premium assets.</em></>} intro="Design Homes is a Sri Lankan premium housing developer. We select prime locations, build premium-quality homes and sell them to discerning buyers, and we bring the same standard to clients who already own land." image={img('1503387762-592deb58ef4e', 1800)} />

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 md:px-8 lg:grid-cols-2">
        <Tilt max={5} className="reveal rounded-[1.75rem]" glare={false}>
          <img src={img('1504307651254-35680f356dfd', 1100)} alt="Our team on site" className="aspect-[4/5] w-full rounded-[1.75rem] object-cover" />
          <img src={img('1600210492486-724fe5c67fb0', 700)} alt="Finished interior" className="pop-z absolute -bottom-10 -right-4 hidden aspect-square w-56 rounded-[1.5rem] border-8 border-paper object-cover shadow-2xl md:block" />
          <div className="pop-z absolute -left-4 top-10 rounded-2xl bg-brick p-5 text-white shadow-2xl">
            <div className="font-display text-5xl">{yearsBuilding()}</div>
            <div className="font-mono text-[0.65rem] uppercase tracking-widest">years building</div>
          </div>
        </Tilt>
        <div>
          <SectionHead no="A" label="Our story" title={<>Started with a toolbox. Grew with <em className="text-brick">trust.</em></>} />
          <div className="reveal mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>We began as a small renovation crew in Nugegoda. Clients kept asking us to design the next extension, then the next house, so we brought architects into the team.</p>
            <p>Today we develop and sell premium houses in selected high-demand locations, design and build homes on clients’ land, renovate, sell verified land and manage projects for people who already have a contractor.</p>
            <p>Our quantity-surveying roots are our advantage: accurate BOQs, transparent costing and disciplined budget control on every project.</p>
            <p className="flex items-start gap-4 text-ink"><LogoMark className="mt-1.5 h-7 w-auto shrink-0" /><span>Like the puzzle pieces in our logo, we believe a great home happens when every piece fits: design, budget, engineering and the people who live there.</span></p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-24 text-paper md:py-32">
        <div className="blueprint-grid-dark absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <SectionHead no="B" light label="What we stand for" title={<>Four promises on <em className="text-sand">every home.</em></>} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] bg-paper/10 md:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.t} className="reveal bg-ink p-8">
                <v.icon className="h-8 w-8 text-sand" strokeWidth={1.4} />
                <h3 className="mt-8 font-display text-2xl">{v.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/65">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2">
          <div>
            <SectionHead no="C" label="How we work" title={<><span className="text-royal">A culture built on</span> <em className="text-brick">seven words.</em></>} intro="We are not just building houses. We are creating premium assets, lifestyle value and peace of mind." />
            <div className="reveal mt-8 flex flex-wrap gap-2.5">
              {brand.culture.map((c) => <span key={c} className="rounded-full border border-royal/30 bg-white px-4 py-2 text-sm font-semibold text-royal">{c}</span>)}
            </div>
          </div>
          <div>
            <SectionHead no="D" label="Partner network" title={<><span className="text-royal">The specialists</span> <em className="text-brick">behind every home.</em></>} />
            <div className="reveal mt-8 flex flex-wrap gap-2.5">
              {partners.map((p) => <span key={p} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium">{p}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHead no="E" label="Our team" title={<>The architects and engineers <em className="text-brick">behind your home.</em></>} />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m, i) => (
            <div key={m.name} className="reveal group" style={{ transitionDelay: `${i * 80}ms` }}>
              <Tilt className="rounded-[1.5rem]">
                <div className="overflow-hidden rounded-[1.5rem] bg-paper-2 shadow-lg shadow-ink/10">
                  <img src={m.image} alt={m.name} className="aspect-[4/5] w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                </div>
              </Tilt>
              <h3 className="mt-4 font-display text-xl">{m.name}</h3>
              <p className="text-sm text-muted">{m.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper-2 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHead no="F" label="Milestones" title={<>Built <em className="text-brick">step by step.</em></>} /></div>
          <ol className="relative lg:col-span-8">
            <span className="absolute bottom-2 left-[3.25rem] top-2 w-px bg-line" />
            {timeline.map(([y, t]) => (
              <li key={y} className="reveal relative flex gap-8 pb-10 last:pb-0">
                <span className="w-14 shrink-0 pt-0.5 font-mono text-sm font-medium text-brick">{y}</span>
                <span className="absolute left-[2.95rem] top-1.5 h-3 w-3 rounded-full border-2 border-paper-2 bg-brick" />
                <p className="pl-4 font-display text-xl md:text-2xl">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="reveal flex flex-wrap items-center justify-center gap-x-14 gap-y-6 text-muted">
          {[[Award, 'CIDA Registered Contractor'], [Sparkles, 'Chartered Architects (SLIA)'], [HardHat, 'IESL Engineers'], [Leaf, 'Green-building practices']].map(([I, l]) => {
            const Icon = I as typeof Award
            return <span key={l as string} className="flex items-center gap-2.5 font-medium"><Icon className="h-5 w-5 text-brick" />{l as string}</span>
          })}
        </div>
      </section>
      <QuoteCta />
    </div>
  )
}
