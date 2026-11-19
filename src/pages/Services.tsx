import { Check } from 'lucide-react'
import { img, services } from '../data/site'
import { Button, PageHero, ServiceIcon, Tilt, useReveal } from '../components/ui'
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
      <QuoteCta />
    </div>
  )
}
