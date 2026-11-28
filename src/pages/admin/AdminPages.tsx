import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, CheckCircle2, Eye, FolderKanban, ImagePlus, Inbox, Mail, MapPin, MessageSquareQuote, Pencil, Phone, Plus, Search, Send, Star, Trash2, TrendingUp, X,
} from 'lucide-react'
import { projects as seedProjects, properties as seedProperties, services, site, type Project } from '../../data/site'
import { getRequests, updateRequest, type QuoteRequest } from '../../lib/demoStore'
import { StatusPill } from '../../components/ui'
import { AdminTitle } from './AdminLayout'

const fmt = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const card = 'rounded-2xl border border-line bg-white'

/* ---------------- Dashboard ---------------- */
export function Dashboard() {
  const reqs = getRequests()
  const stats = [
    { label: 'New requests', value: reqs.filter((r) => r.status === 'New').length, icon: Inbox, tone: 'bg-brick text-white' },
    { label: 'Quotes this month', value: reqs.filter((r) => r.kind === 'Quotation').length, icon: TrendingUp, tone: 'bg-blueprint text-white' },
    { label: 'Published projects', value: seedProjects.length, icon: FolderKanban, tone: 'bg-ink text-paper' },
    { label: 'Active listings', value: seedProperties.filter((p) => p.status !== 'Sold').length, icon: Star, tone: 'bg-sand text-ink' },
  ]
  const byService = services.map((s) => ({ t: s.title, n: reqs.filter((r) => r.service === s.title).length + (s.no.charCodeAt(1) % 4) }))
  const max = Math.max(...byService.map((b) => b.n))
  return (
    <>
      <AdminTitle title="Welcome back" sub="Here’s what’s happening with your website." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-5`}>
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.tone}`}><s.icon className="h-5 w-5" /></span>
            <div className="mt-4 font-display text-4xl">{s.value}</div>
            <div className="text-sm text-muted">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className={`${card} xl:col-span-2`}>
          <div className="flex items-center justify-between border-b border-line p-5">
            <h2 className="font-semibold">Latest requests</h2>
            <Link to="/admin/requests" className="flex items-center gap-1 text-sm font-semibold text-brick">View all<ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          <ul className="divide-y divide-line">
            {reqs.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Link to={`/admin/requests?id=${r.id}`} className="flex items-center gap-4 p-4 hover:bg-paper/60">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper font-semibold">{r.name[0]}</span>
                  <div className="min-w-0 flex-1"><div className="truncate font-medium">{r.name}</div><div className="truncate text-sm text-muted">{r.service}</div></div>
                  <span className="hidden text-xs text-muted sm:block">{fmt(r.createdAt)}</span>
                  <StatusPill status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${card} p-5`}>
          <h2 className="font-semibold">Requests by service</h2>
          <ul className="mt-5 space-y-4">
            {byService.map((b) => (
              <li key={b.t}>
                <div className="flex justify-between text-sm"><span>{b.t}</span><span className="font-mono text-muted">{b.n}</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-paper-2"><div className="h-full rounded-full bg-brick" style={{ width: `${(b.n / max) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

/* ---------------- Requests ---------------- */
export function Requests() {
  const [list, setList] = useState(getRequests)
  const [filter, setFilter] = useState<'All' | QuoteRequest['status']>('All')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(() => new URLSearchParams(location.hash.split('?')[1]).get('id'))
  const shown = list.filter((r) => (filter === 'All' || r.status === filter) && `${r.name} ${r.service} ${r.id} ${r.location}`.toLowerCase().includes(q.toLowerCase()))
  const current = list.find((r) => r.id === sel)
  const patch = (id: string, p: Partial<QuoteRequest>) => { updateRequest(id, p); setList(getRequests()) }

  return (
    <>
      <AdminTitle title="Quotes & enquiries" sub="Every form submitted on the website lands here and is emailed to you." />
      <div className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="flex flex-wrap gap-1">
            {(['All', 'New', 'Contacted', 'Quoted', 'Closed'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === f ? 'bg-ink text-paper' : 'hover:bg-paper'}`}>
                {f} <span className="opacity-60">{f === 'All' ? list.length : list.filter((r) => r.status === f).length}</span>
              </button>
            ))}
          </div>
          <label className="ml-auto flex items-center gap-2 rounded-lg border border-line px-3 py-2"><Search className="h-4 w-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="w-40 text-sm outline-none" /></label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-paper/60 text-left font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              <tr><th className="p-4">Ref</th><th className="p-4">Customer</th><th className="p-4">Service</th><th className="p-4">Budget</th><th className="p-4">Received</th><th className="p-4">Status</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((r) => (
                <tr key={r.id} onClick={() => setSel(r.id)} className="cursor-pointer hover:bg-paper/60">
                  <td className="p-4 font-mono text-xs">{r.id}</td>
                  <td className="p-4"><div className="font-medium">{r.name}</div><div className="text-xs text-muted">{r.location || r.email}</div></td>
                  <td className="p-4">{r.service}</td>
                  <td className="p-4 text-muted">{r.budget ?? '—'}</td>
                  <td className="p-4 text-muted">{fmt(r.createdAt)}</td>
                  <td className="p-4"><StatusPill status={r.status} /></td>
                  <td className="p-4 text-right"><Eye className="ml-auto h-4 w-4 text-muted" /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="p-10 text-center text-muted">No requests match.</p>}
        </div>
      </div>
      {current && <RequestDrawer r={current} onClose={() => setSel(null)} onPatch={(p) => patch(current.id, p)} />}
    </>
  )
}

function RequestDrawer({ r, onClose, onPatch }: { r: QuoteRequest; onClose: () => void; onPatch: (p: Partial<QuoteRequest>) => void }) {
  const [reply, setReply] = useState(false)
  const [sent, setSent] = useState(false)
  const [notes, setNotes] = useState(r.notes ?? '')
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40" onClick={onClose}>
      <aside className="h-full w-full max-w-xl animate-rise overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-line bg-white p-6">
          <div><div className="font-mono text-xs text-muted">{r.id} · {r.kind}</div><h2 className="mt-1 font-display text-2xl">{r.name}</h2><div className="text-sm text-muted">{fmt(r.createdAt)}</div></div>
          <button aria-label="Close" onClick={onClose}><X /></button>
        </div>
        <div className="space-y-6 p-6">
          <div className="flex flex-wrap gap-2">
            {(['New', 'Contacted', 'Quoted', 'Closed'] as const).map((s) => (
              <button key={s} onClick={() => onPatch({ status: s })} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${r.status === s ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink'}`}>{s}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <a href={`tel:${r.phone}`} className="flex items-center gap-2 rounded-xl bg-paper p-3 font-medium"><Phone className="h-4 w-4 text-brick" />{r.phone}</a>
            <a href={`mailto:${r.email}`} className="flex items-center gap-2 truncate rounded-xl bg-paper p-3 font-medium"><Mail className="h-4 w-4 shrink-0 text-brick" /><span className="truncate">{r.email}</span></a>
          </div>
          <dl className="divide-y divide-line rounded-xl border border-line text-sm">
            {[['Service', r.service], ['Location', r.location], ['Land size', r.landSize], ['Budget', r.budget], ['Timeline', r.timeline]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="col-span-2 font-medium">{v}</dd></div>
            ))}
          </dl>
          <div><div className="label">Customer message</div><p className="rounded-xl bg-paper p-4 text-sm leading-relaxed">{r.message || '—'}</p></div>
          <div>
            <label className="label">Internal notes</label>
            <textarea rows={3} className="field text-sm" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => onPatch({ notes })} placeholder="Only visible to you" />
          </div>
          {!reply ? (
            <button onClick={() => setReply(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brick py-3.5 font-semibold text-white hover:bg-brick-2"><Send className="h-4 w-4" />Reply by email</button>
          ) : sent ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800"><CheckCircle2 className="h-5 w-5" />Email sent to {r.email}</div>
          ) : (
            <div className="space-y-3 rounded-xl border border-line p-4">
              <div className="text-sm"><span className="text-muted">To:</span> {r.email}</div>
              <input className="field text-sm" defaultValue={`Re: Your request ${r.id} – ${site.fullName}`} />
              <textarea rows={6} className="field text-sm" defaultValue={`Dear ${r.name.split(' ')[0]},\n\nThank you for contacting ${site.fullName} about ${r.service.toLowerCase()}. We'd like to arrange a free site visit to understand your requirements better.\n\nWould this Saturday at 10.00am suit you?\n\nKind regards,\nDesign Homes team\n${site.phone}`} />
              <div className="flex gap-2">
                <button onClick={() => { setSent(true); if (r.status === 'New') onPatch({ status: 'Contacted' }) }} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-semibold text-paper"><Send className="h-4 w-4" />Send email</button>
                <button onClick={() => setReply(false)} className="rounded-xl border border-line px-4 text-sm">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

/* ---------------- Projects ---------------- */
export function AdminProjects() {
  const [list, setList] = useState<Project[]>(seedProjects)
  const [editing, setEditing] = useState<Project | 'new' | null>(null)
  return (
    <>
      <AdminTitle title="Projects" sub="Projects you publish here appear on the website’s portfolio." action={<button onClick={() => setEditing('new')} className="flex items-center gap-2 rounded-xl bg-brick px-5 py-3 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Add project</button>} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => (
          <div key={p.slug} className={`${card} overflow-hidden`}>
            <div className="relative h-44"><img src={p.cover.replace('w=1200', 'w=600')} alt="" className="h-full w-full object-cover" />
              <div className="absolute left-3 top-3 flex gap-2"><StatusPill status="Published" />{p.featured && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">★ Featured</span>}</div>
            </div>
            <div className="p-4">
              <div className="font-semibold">{p.title}</div>
              <div className="mt-0.5 flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{p.location} · {p.category} · {p.year}</div>
              {p.ownerFeedback
                ? <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />Owner feedback · {'★'.repeat(p.ownerFeedback.rating)}</div>
                : <button onClick={() => setEditing(p)} className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-brick hover:underline"><MessageSquareQuote className="h-3.5 w-3.5" />Add owner feedback</button>}
              <div className="mt-4 flex gap-2">
                <button onClick={() => setEditing(p)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-sm font-medium hover:border-ink"><Pencil className="h-3.5 w-3.5" />Edit</button>
                <Link to={`/projects/${p.slug}`} target="_blank" className="grid w-10 place-items-center rounded-lg border border-line hover:border-ink"><Eye className="h-4 w-4" /></Link>
                <button onClick={() => confirm(`Delete “${p.title}”?`) && setList((l) => l.filter((x) => x !== p))} className="grid w-10 place-items-center rounded-lg border border-line text-brick hover:border-brick"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <ProjectForm
          project={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(p) => { setList((l) => (editing === 'new' ? [p, ...l] : l.map((x) => (x === editing ? p : x)))); setEditing(null) }}
        />
      )}
    </>
  )
}

function ProjectForm({ project, onClose, onSave }: { project: Project | null; onClose: () => void; onSave: (p: Project) => void }) {
  const [photos, setPhotos] = useState<string[]>(project?.gallery ?? [])
  const [cover, setCover] = useState(0)
  const onFiles = (files: FileList | null) => {
    if (!files) return
    setPhotos((p) => [...p, ...Array.from(files).map((f) => URL.createObjectURL(f))])
  }
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40" onClick={onClose}>
      <form
        className="h-full w-full max-w-2xl animate-rise overflow-y-auto bg-white"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          const title = String(f.get('title'))
          const ordered = photos.length ? [photos[cover], ...photos.filter((_, i) => i !== cover)] : [seedProjects[0].cover]
          onSave({
            slug: project?.slug ?? title.toLowerCase().replace(/\W+/g, '-'), title, location: String(f.get('location')), year: Number(f.get('year')),
            category: f.get('category') as Project['category'], area: String(f.get('area')), duration: String(f.get('duration')),
            summary: String(f.get('summary')), featured: f.get('featured') === 'on', cover: ordered[0], gallery: ordered,
            ownerFeedback: String(f.get('fbQuote') ?? '').trim()
              ? {
                  quote: String(f.get('fbQuote')).trim(), name: String(f.get('fbName')).trim(), role: String(f.get('fbRole')).trim() || 'Homeowner',
                  rating: Number(f.get('fbRating')), handedOver: String(f.get('fbHandedOver')).trim(),
                }
              : undefined,
          })
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white p-6">
          <h2 className="font-display text-2xl">{project ? 'Edit project' : 'New project'}</h2>
          <button type="button" aria-label="Close" onClick={onClose}><X /></button>
        </div>
        <div className="space-y-5 p-6">
          <div><label className="label">Project title</label><input required name="title" className="field" defaultValue={project?.title} placeholder="e.g. Kottawa Family Residence" /></div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div><label className="label">Location</label><input required name="location" className="field" defaultValue={project?.location} /></div>
            <div><label className="label">Category</label><select name="category" className="field" defaultValue={project?.category}>{['Residential', 'Luxury', 'Renovation', 'Commercial'].map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Year completed</label><input name="year" type="number" className="field" defaultValue={project?.year ?? 2026} /></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="label">Floor area</label><input name="area" className="field" defaultValue={project?.area} placeholder="2,400 sq.ft" /></div>
            <div><label className="label">Duration</label><input name="duration" className="field" defaultValue={project?.duration} placeholder="10 months" /></div>
          </div>
          <div><label className="label">Description</label><textarea name="summary" rows={4} className="field" defaultValue={project?.summary} /></div>
          <div>
            <span className="label">Photos <span className="font-normal text-muted">(click a photo to set it as the cover)</span></span>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {photos.map((ph, i) => (
                <div key={ph + i} className={`group relative aspect-square overflow-hidden rounded-xl ring-offset-2 ${cover === i ? 'ring-2 ring-brick' : ''}`}>
                  <button type="button" onClick={() => setCover(i)} className="h-full w-full"><img src={ph.includes('unsplash') ? ph.replace('w=1200', 'w=300') : ph} alt="" className="h-full w-full object-cover" /></button>
                  {cover === i && <span className="absolute bottom-1 left-1 rounded bg-brick px-1.5 py-0.5 text-[0.6rem] font-bold text-white">COVER</span>}
                  <button type="button" aria-label="Remove" onClick={() => { setPhotos((p) => p.filter((_, k) => k !== i)); setCover(0) }} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 opacity-0 group-hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted transition hover:border-ink hover:text-ink">
                <span className="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus className="h-6 w-6" />Add photos</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
              </label>
            </div>
          </div>
          <fieldset className="rounded-2xl border border-line p-5">
            <legend className="flex items-center gap-2 px-2 font-semibold"><MessageSquareQuote className="h-4 w-4 text-brick" />Owner feedback</legend>
            <p className="-mt-1 mb-4 text-sm text-muted">Add this after handing the property over. It appears on the project page and in the homepage testimonials. Leave the feedback empty to hide it.</p>
            <div className="space-y-4">
              <div><label className="label">Feedback</label><textarea name="fbQuote" rows={3} className="field" defaultValue={project?.ownerFeedback?.quote} placeholder="What the owner said about their home and working with us" /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label">Owner name</label><input name="fbName" className="field" defaultValue={project?.ownerFeedback?.name} /></div>
                <div><label className="label">Shown as</label><input name="fbRole" className="field" defaultValue={project?.ownerFeedback?.role} placeholder="Homeowner" /></div>
                <div><label className="label">Rating</label><select name="fbRating" className="field" defaultValue={project?.ownerFeedback?.rating ?? 5}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}</select></div>
                <div><label className="label">Handed over</label><input name="fbHandedOver" className="field" defaultValue={project?.ownerFeedback?.handedOver} placeholder="e.g. March 2026" /></div>
              </div>
            </div>
          </fieldset>
          <label className="flex items-center gap-3 rounded-xl bg-paper p-4 text-sm font-medium"><input type="checkbox" name="featured" defaultChecked={project?.featured} className="h-4 w-4 accent-[#c8372d]" />Feature this project on the home page</label>
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-line bg-white p-6">
          <button className="flex-1 rounded-xl bg-ink py-3.5 font-semibold text-paper">{project ? 'Save changes' : 'Publish project'}</button>
          <button type="button" onClick={onClose} className="rounded-xl border border-line px-6">Cancel</button>
        </div>
      </form>
    </div>
  )
}

/* ---------------- Properties ---------------- */
export function AdminProperties() {
  const [list, setList] = useState(seedProperties)
  return (
    <>
      <AdminTitle title="Properties for sale" sub="Houses, luxury homes and land listings." action={<button className="flex items-center gap-2 rounded-xl bg-brick px-5 py-3 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Add listing</button>} />
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-paper/60 text-left font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            <tr><th className="p-4">Listing</th><th className="p-4">Type</th><th className="p-4">Price</th><th className="p-4">Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="p-4"><div className="flex items-center gap-3"><img src={p.image.replace('w=900', 'w=160')} alt="" className="h-12 w-16 rounded-lg object-cover" /><div><div className="font-medium">{p.title}</div><div className="text-xs text-muted">{p.id} · {p.location}</div></div></div></td>
                <td className="p-4">{p.type}</td>
                <td className="p-4 font-medium">{p.price}</td>
                <td className="p-4">
                  <select value={p.status} onChange={(e) => setList((l) => l.map((x) => (x.id === p.id ? { ...x, status: e.target.value as typeof p.status } : x)))} className="rounded-lg border border-line px-2 py-1.5">
                    {['Available', 'Reserved', 'Sold'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-4 text-right"><button className="rounded-lg border border-line p-2 hover:border-ink"><Pencil className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------------- Settings ---------------- */
export function AdminSettings() {
  const [saved, setSaved] = useState(false)
  const preview = useMemo(() => `New quotation request Q-1043\n\nService: Build on Your Land\nCustomer: Sanjeewa Kumara · +94 71 555 0142\nLocation: Kottawa · Budget: LKR 30 – 50 Mn\n\nOpen in owner portal →`, [])
  return (
    <>
      <AdminTitle title="Settings" sub="Control where quotation emails go and the contact details shown on the website." />
      <form onSubmit={(e) => { e.preventDefault(); setSaved(true); setTimeout(() => setSaved(false), 2500) }} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className={`${card} p-6`}>
            <h2 className="font-semibold">Quotation emails</h2>
            <p className="mt-1 text-sm text-muted">When a customer submits a quote or enquiry, an email is sent to these addresses.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div><label className="label">Send notifications to</label><input className="field" defaultValue={site.email} /></div>
              <div><label className="label">CC (optional)</label><input className="field" placeholder="Optional second email" /></div>
            </div>
            <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" defaultChecked className="h-4 w-4 accent-[#c8372d]" />Send an automatic “we received your request” email to the customer</label>
            <div className="mt-5"><label className="label">Auto-reply message</label><textarea rows={4} className="field text-sm" defaultValue={`Thank you for contacting Design Homes & Constructions. We've received your request and a member of our team will call you within one working day.`} /></div>
          </section>
          <section className={`${card} p-6`}>
            <h2 className="font-semibold">Contact details shown on the website</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div><label className="label">Phone</label><input className="field" defaultValue={site.phone} /></div>
              <div><label className="label">WhatsApp number</label><input className="field" defaultValue={site.phone} /></div>
              <div><label className="label">Public email</label><input className="field" defaultValue={site.email} /></div>
              <div><label className="label">Opening hours</label><input className="field" defaultValue={site.hours} /></div>
              <div className="sm:col-span-2"><label className="label">Office address</label><input className="field" defaultValue={site.address} /></div>
              <div className="sm:col-span-2"><label className="label">Facebook page</label><input className="field" defaultValue={site.facebook} /></div>
            </div>
          </section>
          <div className="flex items-center gap-4">
            <button className="rounded-xl bg-ink px-8 py-3.5 font-semibold text-paper">Save settings</button>
            {saved && <span className="flex items-center gap-2 text-sm font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4" />Saved</span>}
          </div>
        </div>
        <aside className={`${card} h-fit p-6`}>
          <h2 className="flex items-center gap-2 font-semibold"><Mail className="h-4 w-4 text-brick" />Email preview</h2>
          <p className="mt-1 text-sm text-muted">What you’ll receive for each new quote.</p>
          <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-paper p-4 font-sans text-sm leading-relaxed">{preview}</pre>
        </aside>
      </form>
    </>
  )
}
