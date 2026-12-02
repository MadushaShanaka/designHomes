import { useState } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { img, services, site } from '../data/site'
import { addRequest } from '../lib/demoStore'
import { Button, FacebookIcon, PageHero, Tilt, WhatsAppIcon, useReveal } from '../components/ui'

export default function Contact() {
  const ref = useReveal()
  const [sent, setSent] = useState(false)
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addRequest({
      kind: 'Enquiry', service: String(f.get('topic')), name: String(f.get('name')), phone: String(f.get('phone')),
      email: String(f.get('email')), location: '', message: String(f.get('message')),
    })
    setSent(true)
  }

  const cards = [
    { icon: Phone, title: 'Call us', value: site.phone, href: site.phoneHref },
    { icon: WhatsAppIcon, title: 'WhatsApp', value: 'Chat with the team', href: site.whatsapp },
    { icon: Mail, title: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: FacebookIcon, title: 'Facebook', value: '@designhomes.lk', href: site.facebook },
  ]

  return (
    <div ref={ref}>
      <PageHero no="06" label="Contact" title={<>Come for tea, <em className="text-sand">leave with a plan.</em></>} intro="Visit our Battaramulla office, call, or send a message. A real person from our team will get back to you." image={img('1600607687939-ce8a6c25118c', 1800)} />

      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-5 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <Tilt key={c.title} className="reveal rounded-[1.5rem]">
            <a href={c.href} target="_blank" rel="noreferrer" className="group block h-full rounded-[1.5rem] border border-line bg-white p-6 shadow-sm transition hover:shadow-2xl">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-brick transition group-hover:bg-brick group-hover:text-white"><c.icon className="h-5 w-5" /></span>
              <div className="mt-5 font-mono text-[0.65rem] uppercase tracking-widest text-muted">{c.title}</div>
              <div className="mt-1 font-semibold [overflow-wrap:anywhere]">{c.value}</div>
            </a>
            </Tilt>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 lg:grid-cols-12">
        <div className="reveal lg:col-span-7">
          <div className="rounded-[1.75rem] border border-line bg-white p-6 md:p-10">
            <h2 className="font-display text-3xl md:text-4xl">Send us a message</h2>
            <p className="mt-2 text-muted">For a detailed estimate, use the <a href="#/quote" className="text-brick underline">quotation form</a>.</p>
            {sent ? (
              <div className="py-16 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                <p className="mt-4 font-display text-2xl">Message sent. Thank you!</p>
                <p className="mt-2 text-muted">We’ll be in touch within one working day.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 grid gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><label className="label">Name</label><input required name="name" className="field" /></div>
                  <div><label className="label">Phone</label><input required name="phone" type="tel" className="field" placeholder="07X XXX XXXX" /></div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><label className="label">Email</label><input required name="email" type="email" className="field" /></div>
                  <div><label className="label">Topic</label>
                    <select name="topic" className="field">
                      <option>General enquiry</option>
                      {services.map((s) => <option key={s.slug} value={s.title}>{s.title === 'Luxury House Selling' ? 'Our luxury house selling' : s.title}</option>)}
                    </select>
                  </div>
                </div>
                <div><label className="label">Message</label><textarea required name="message" rows={5} className="field" /></div>
                <Button type="submit" className="w-full sm:w-fit">Send message</Button>
              </form>
            )}
          </div>
        </div>
        <div className="reveal space-y-5 lg:col-span-5">
          <div className="overflow-hidden rounded-[1.75rem] border border-line">
            <iframe title="Office location" src={site.mapEmbed} className="h-80 w-full grayscale-[40%]" loading="lazy" />
          </div>
          <div className="rounded-[1.75rem] bg-ink p-7 text-paper">
            <div className="flex gap-4"><MapPin className="h-5 w-5 shrink-0 text-sand" /><div><div className="font-semibold">Head office</div><div className="text-paper/70">{site.address}</div><a href={site.mapLink} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-paper underline-offset-4 hover:underline">Get directions ↗</a><div className="mt-1 text-sm text-sand">Serving {site.serving}</div></div></div>
            <div className="mt-5 flex gap-4"><Clock className="h-5 w-5 shrink-0 text-sand" /><div><div className="font-semibold">Opening hours</div><div className="text-paper/70">{site.hours}<br />Sunday by appointment</div></div></div>
          </div>
        </div>
      </section>
    </div>
  )
}
