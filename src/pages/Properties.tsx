import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bath, BedDouble, CheckCircle2, MapPin, Ruler, X } from 'lucide-react'
import { img, properties, type Property } from '../data/site'
import { addRequest } from '../lib/demoStore'
import { Button, PageHero, StatusPill, Tilt, useReveal } from '../components/ui'

const types = ['All', 'House', 'Luxury House', 'Land'] as const

export default function Properties() {
  const [params, setParams] = useSearchParams()
  const type = (params.get('type') as (typeof types)[number]) || 'All'
  const [hideSold, setHideSold] = useState(false)
  const [enquire, setEnquire] = useState<Property | null>(null)
  const list = properties.filter((p) => (type === 'All' || p.type === type) && (!hideSold || p.status !== 'Sold'))
  const ref = useReveal([type, hideSold])

  return (
    <div ref={ref}>
      <PageHero
        no="04"
        label="Properties for sale"
        title={<>Premium homes in <em className="text-sand">prime locations.</em></>}
        intro="Fully developed premium houses, built by our own team and released in limited numbers, with clear deeds, approvals and transparent pricing."
        image={img('1512917774080-9991f1c4c750', 1800)}
      />
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-3">
          <div className="flex flex-wrap gap-1">
            {types.map((t) => (
              <button key={t} onClick={() => setParams(t === 'All' ? {} : { type: t })} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${type === t ? 'bg-ink text-paper' : 'hover:bg-paper'}`}>{t}</button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 px-3 text-sm font-medium">
            <input type="checkbox" checked={hideSold} onChange={(e) => setHideSold(e.target.checked)} className="h-4 w-4 accent-[#c8372d]" />
            Hide sold
          </label>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="reveal">
            <Tilt max={7} className="h-full rounded-[1.5rem]">
            <article className={`flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-sm transition hover:shadow-2xl ${p.status === 'Sold' ? 'opacity-70' : ''}`}>
              <div className="relative h-60 overflow-hidden">
                <img src={p.image} alt={p.title} className={`h-full w-full object-cover ${p.status === 'Sold' ? 'grayscale' : ''}`} />
                <div className="absolute left-4 top-4 flex gap-2"><StatusPill status={p.status} /></div>
                <span className="absolute bottom-4 right-4 rounded-full bg-ink/80 px-3 py-1 font-mono text-[0.65rem] text-paper backdrop-blur">{p.id}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="font-mono text-[0.65rem] uppercase tracking-widest text-brick">{p.type}</div>
                <h3 className="mt-2 font-display text-2xl">{p.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{p.location}</p>
                <div className="mb-6 mt-4 flex flex-wrap gap-4 text-sm text-ink-2">
                  {p.beds && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4" />{p.beds} beds</span>}
                  {p.baths && <span className="flex items-center gap-1.5"><Bath className="h-4 w-4" />{p.baths} baths</span>}
                  <span className="flex items-center gap-1.5"><Ruler className="h-4 w-4" />{p.size}</span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-5">
                  <span className="text-lg font-bold">{p.price}</span>
                  <button disabled={p.status === 'Sold'} onClick={() => setEnquire(p)} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-brick disabled:cursor-not-allowed disabled:bg-stone-300">
                    {p.status === 'Sold' ? 'Sold' : 'Enquire'}
                  </button>
                </div>
              </div>
            </article>
            </Tilt>
            </div>
          ))}
        </div>
        {list.length === 0 && <p className="py-20 text-center text-muted">No listings match these filters right now.</p>}
      </section>
      {enquire && <EnquiryModal property={enquire} onClose={() => setEnquire(null)} />}
    </div>
  )
}

function EnquiryModal({ property, onClose }: { property: Property; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addRequest({
      kind: 'Enquiry', service: `Property ${property.id}`, name: String(f.get('name')), phone: String(f.get('phone')),
      email: String(f.get('email')), location: property.location, message: String(f.get('message')),
    })
    setSent(true)
  }
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="w-full max-w-lg animate-rise rounded-t-3xl bg-paper p-7 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-brick">Enquiry · {property.id}</div>
            <h3 className="mt-1 font-display text-2xl">{property.title}</h3>
            <p className="text-sm text-muted">{property.location} · {property.price}</p>
          </div>
          <button aria-label="Close" onClick={onClose}><X /></button>
        </div>
        {sent ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <p className="mt-4 font-display text-2xl">Thank you! We’ll call you shortly.</p>
            <p className="mt-2 text-sm text-muted">A copy has been sent to your email.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div><label className="label">Your name</label><input required name="name" className="field" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Phone</label><input required name="phone" type="tel" className="field" placeholder="07X XXX XXXX" /></div>
              <div><label className="label">Email</label><input required name="email" type="email" className="field" /></div>
            </div>
            <div><label className="label">Message</label><textarea name="message" rows={3} className="field" defaultValue={`I’m interested in ${property.title} (${property.id}). Please contact me to arrange a viewing.`} /></div>
            <Button type="submit" className="w-full">Send enquiry</Button>
          </form>
        )}
      </div>
    </div>
  )
}
