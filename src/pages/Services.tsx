import { Check } from 'lucide-react'
import { digital, features, img, services, stages } from '../data/site'
import { Button, PageHero, SectionHead, ServiceIcon, Tilt, useReveal } from '../components/ui'
import { QuoteCta } from './Home'

export default function Services() {
  const ref = useReveal()
  return (
    <div ref={ref}>
      <PageHero
        no="01"
        label="Services"
        title={<>Everything between an idea and the <em className="text-sand">keys in your hand.</em></>}
        intro="Buy, build, renovate or invest. Whichever you choose, the same architects, engineers and site teams look after you from start to finish."
        image={img('1541888946425-d81bb19240f5', 1800)}
      />

      {/* Quick index */}
      <div className="sticky top-[68px] z-30 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-3 md:px-8">
          {services.map((s) => (
            <a key={s.slug} href={`#/services#${s.slug}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.slug)?.scrollIntoView({ behavior: 'smooth' }) }} className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:border-ink hover:bg-ink hover:text-paper">
              <span className="mr-1.5 font-mono text-xs text-brick">{s.no}</span>{s.title}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        {services.map((s, i) => (
          <section key={s.slug} id={s.slug} className="scroll-mt-36 border-b border-line py-14 first:pt-0 last:border-0 md:py-20">
            <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <div className="reveal">
                <Tilt max={7} className="rounded-[1.75rem]">
                  <img src={s.image} alt={s.title} className="aspect-[5/4] w-full rounded-[1.75rem] object-cover shadow-2xl shadow-ink/15" />
                  <span className="pop-z absolute -bottom-5 left-6 rounded-2xl bg-ink px-5 py-3 font-display text-4xl text-paper shadow-xl">{s.no}</span>
                  <span className="pop-z-sm absolute right-6 top-6 grid h-14 w-14 place-items-center rounded-2xl bg-paper text-brick shadow-xl"><ServiceIcon name={s.icon} className="h-7 w-7" /></span>
                </Tilt>
              </div>
              <div className="reveal">
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-brick">Service {s.no}</div>
                <h2 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">{s.title}</h2>
                <p className="mt-3 text-lg font-medium text-ink-2">{s.short}</p>
                <p className="mt-4 leading-relaxed text-muted">{s.body}</p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm font-medium">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-paper"><Check className="h-3.5 w-3.5" /></span>{p}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button to={`/quote?service=${s.slug}`}>Get a quote</Button>
                  <Button to="/projects" variant="ghost">Related projects</Button>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
      <Delivery />
      <QuoteCta />
    </div>
  )
}

/** How every project is delivered: stage gates, cost control, options and updates. */
function Delivery() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink py-24 text-paper md:py-32">
        <div className="blueprint-grid-dark absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <SectionHead no="A" light label="How we deliver" title={<>Eleven stage gates. <em className="text-sand">No shortcuts.</em></>} intro="Every project passes the same gates, in order, and none starts until the last is signed off." />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] bg-paper/10 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map(([t, d], i) => (
              <li key={t} className="reveal bg-ink p-6" style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
                <div className="font-mono text-xs text-sand">{String(i + 1).padStart(2, '0')}</div>
                <div className="mt-3 font-display text-2xl">{t}</div>
                <p className="mt-2 text-sm leading-relaxed text-paper/60">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-2">
        <div>
          <SectionHead no="B" label="Cost control" title={<>Led by a <em className="text-brick">quantity surveyor.</em></>} />
          <ul className="reveal mt-8 space-y-5">
            {[
              ['Accurate BOQs', 'An itemised Bill of Quantities before any work begins.'],
              ['Transparent costing', 'You see exactly what every part of your home costs.'],
              ['Milestone billing', 'Advance and stage payments tied to clear, visible milestones.'],
              ['Approved variations only', 'No additional work starts until you have approved its price in writing.'],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-paper"><Check className="h-3.5 w-3.5" /></span>
                <span><b className="block text-lg">{t}</b><span className="text-muted">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHead no="C" label="Built in" title={<>Ready for the <em className="text-brick">way you’ll live.</em></>} />
          <div className="reveal mt-8 flex flex-wrap gap-2.5">
            {features.map((f) => <span key={f} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium">{f}</span>)}
          </div>
          <div className="reveal mt-10 grid gap-6 sm:grid-cols-2">
            {digital.map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-paper-2 p-5">
                <div className="font-semibold">{t}</div>
                <p className="mt-1.5 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
