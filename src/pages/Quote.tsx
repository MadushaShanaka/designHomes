import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Mail, Phone } from 'lucide-react'
import { services, site } from '../data/site'
import { addRequest, type QuoteRequest } from '../lib/demoStore'
import { ServiceIcon, SheetLabel, WhatsAppIcon } from '../components/ui'

const budgets = ['Below LKR 2 Mn', 'LKR 2 – 5 Mn', 'LKR 5 – 10 Mn', 'LKR 10 – 30 Mn', 'LKR 30 – 50 Mn', 'LKR 50 – 100 Mn', 'Above LKR 100 Mn', 'Not sure yet']
const timelines = ['ASAP', 'Within 3 months', 'Within 6 months', '6 – 12 months', 'Just exploring']
const steps = ['Service', 'Details', 'Contact', 'Review']

export default function Quote() {
  const [params] = useSearchParams()
  const initial = services.find((s) => s.slug === params.get('service'))
  const [step, setStep] = useState(initial ? 1 : 0)
  const [done, setDone] = useState<QuoteRequest | null>(null)
  const [form, setForm] = useState({
    service: initial?.title ?? '', location: '', landSize: '', budget: '', timeline: '', message: '',
    name: '', phone: '', email: '',
  })
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const canNext = [
    !!form.service,
    !!form.location && !!form.budget && !!form.timeline,
    !!form.name && /^[+\d\s-]{9,}$/.test(form.phone) && /\S+@\S+\.\S+/.test(form.email),
    true,
  ][step]

  const submit = () => setDone(addRequest({ kind: 'Quotation', ...form }))

  return (
    <div className="min-h-screen bg-paper pt-28 md:pt-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-24 md:px-8 lg:grid-cols-12">
        {/* Side panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 overflow-hidden rounded-[1.75rem] bg-ink p-8 text-paper">
            <div className="blueprint-grid-dark pointer-events-none absolute inset-0" />
            <div className="relative">
              <SheetLabel no="Q" light>Free estimate</SheetLabel>
              <h1 className="mt-5 font-display text-4xl leading-tight">Request a quotation</h1>
              <p className="mt-4 text-paper/70">Four quick steps. Our team reviews every request personally and replies within one working day.</p>
              <ol className="mt-8 space-y-1">
                {steps.map((s, i) => (
                  <li key={s} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${i === step && !done ? 'bg-paper/10' : ''}`}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full font-mono text-xs ${i < step || done ? 'bg-brick text-white' : i === step ? 'bg-paper text-ink' : 'border border-paper/25 text-paper/50'}`}>
                      {i < step || done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <span className={i <= step || done ? '' : 'text-paper/50'}>{s}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-8 space-y-3 border-t border-paper/10 pt-6 text-sm text-paper/70">
                <a href={site.phoneHref} className="flex items-center gap-3 hover:text-paper"><Phone className="h-4 w-4 text-sand" />{site.phone}</a>
                <a href={site.whatsapp} className="flex items-center gap-3 hover:text-paper"><WhatsAppIcon className="h-4 w-4 text-sand" />Chat on WhatsApp</a>
                <span className="flex items-center gap-3"><Clock className="h-4 w-4 text-sand" />Reply within 1 working day</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Form */}
        <section className="lg:col-span-8">
          <div className="rounded-[1.75rem] border border-line bg-white p-6 md:p-10">
            {done ? (
              <div className="animate-rise py-10 text-center">
                <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" />
                <h2 className="mt-6 font-display text-4xl">Request received!</h2>
                <p className="mx-auto mt-3 max-w-md text-muted">Thank you, {done.name.split(' ')[0]}. Your reference is <b className="font-mono text-ink">{done.id}</b>. We’ve emailed a copy to {done.email} and notified our team.</p>
                <div className="mx-auto mt-8 max-w-md rounded-2xl bg-paper p-5 text-left text-sm">
                  <div className="flex items-center gap-2 font-semibold"><Mail className="h-4 w-4 text-brick" />What happens next</div>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted">
                    <li>An engineer reviews your request today.</li>
                    <li>We call you to confirm details and book a free site visit.</li>
                    <li>You receive a written estimate.</li>
                  </ol>
                </div>
                <div className="mt-8 flex justify-center gap-3">
                  <Link to="/" className="rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-ink">Back to home</Link>
                  <Link to="/projects" className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper">Browse projects</Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-8 h-1 overflow-hidden rounded-full bg-paper-2"><div className="h-full bg-brick transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>

                {step === 0 && (
                  <div key="s0" className="animate-rise">
                    <h2 className="font-display text-3xl">What can we help you with?</h2>
                    <p className="mt-2 text-muted">Pick the service that fits best. You can mention others in the next step.</p>
                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                      {services.map((s) => (
                        <button key={s.slug} onClick={() => { set('service', s.title); setStep(1) }} className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition hover:border-ink ${form.service === s.title ? 'border-brick bg-brick/5 ring-2 ring-brick/20' : 'border-line'}`}>
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper text-brick"><ServiceIcon name={s.icon} className="h-5 w-5" /></span>
                          <span><span className="block font-semibold">{s.title}</span><span className="text-sm text-muted">{s.short}</span></span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div key="s1" className="animate-rise">
                    <h2 className="font-display text-3xl">Tell us about the project</h2>
                    <p className="mt-2 text-muted">Service: <b className="text-ink">{form.service}</b> · <button onClick={() => setStep(0)} className="text-brick underline">change</button></p>
                    <div className="mt-8 grid gap-5 sm:grid-cols-2">
                      <div><label className="label">Project location / city *</label><input className="field" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Maharagama" /></div>
                      <div><label className="label">Land size (if known)</label><input className="field" value={form.landSize} onChange={(e) => set('landSize', e.target.value)} placeholder="e.g. 12 perches" /></div>
                    </div>
                    <div className="mt-6"><span className="label">Approximate budget *</span>
                      <div className="flex flex-wrap gap-2">{budgets.map((b) => <Chip key={b} on={form.budget === b} onClick={() => set('budget', b)}>{b}</Chip>)}</div>
                    </div>
                    <div className="mt-6"><span className="label">When would you like to start? *</span>
                      <div className="flex flex-wrap gap-2">{timelines.map((t) => <Chip key={t} on={form.timeline === t} onClick={() => set('timeline', t)}>{t}</Chip>)}</div>
                    </div>
                    <div className="mt-6"><label className="label">Anything else we should know?</label><textarea rows={4} className="field" value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Number of bedrooms, style you like, current condition of the house…" /></div>
                  </div>
                )}

                {step === 2 && (
                  <div key="s2" className="animate-rise">
                    <h2 className="font-display text-3xl">How can we reach you?</h2>
                    <p className="mt-2 text-muted">We only use this to reply to your request.</p>
                    <div className="mt-8 grid gap-5">
                      <div><label className="label">Full name *</label><input className="field" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div><label className="label">Phone / WhatsApp *</label><input type="tel" className="field" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="07X XXX XXXX" /></div>
                        <div><label className="label">Email *</label><input type="email" className="field" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" /></div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div key="s3" className="animate-rise">
                    <h2 className="font-display text-3xl">Check & send</h2>
                    <dl className="mt-8 divide-y divide-line rounded-2xl border border-line">
                      {([['Service', form.service], ['Location', form.location], ['Land size', form.landSize || '—'], ['Budget', form.budget], ['Start', form.timeline], ['Name', form.name], ['Phone', form.phone], ['Email', form.email], ['Notes', form.message || '—']] as const).map(([k, v]) => (
                        <div key={k} className="grid grid-cols-3 gap-4 px-5 py-3.5 text-sm"><dt className="text-muted">{k}</dt><dd className="col-span-2 font-medium">{v}</dd></div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="mt-10 flex items-center justify-between">
                  <button onClick={() => setStep((s) => Math.max(0, s - 1))} className={`flex items-center gap-2 text-sm font-semibold ${step === 0 ? 'invisible' : ''}`}><ArrowLeft className="h-4 w-4" />Back</button>
                  {step < 3 ? (
                    <button disabled={!canNext} onClick={() => setStep((s) => s + 1)} className="flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-paper transition hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-30">Continue<ArrowRight className="h-4 w-4" /></button>
                  ) : (
                    <button onClick={submit} className="flex items-center gap-2 rounded-full bg-brick px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-brick-2">Send request<ArrowRight className="h-4 w-4" /></button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${on ? 'border-ink bg-ink text-paper' : 'border-line bg-white hover:border-ink'}`}>{children}</button>
  )
}
