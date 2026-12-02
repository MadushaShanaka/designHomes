import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Clock, Mail, Map as MapIcon, MapPin, Menu, Phone, X } from 'lucide-react'
import { services, site } from '../data/site'
import { FacebookIcon, Logo, WhatsAppIcon } from './ui'

const nav = [
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/properties', label: 'Properties' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function Header() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      // Over the cinematic (black) sections the bar turns into dark glass instead of paper.
      const y = 40
      setDark([...document.querySelectorAll('[data-dark]')].some((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y }))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])
  useEffect(() => setOpen(false), [pathname])

  const glass = dark && scrolled && !open
  const solid = !glass && (scrolled || open || pathname === '/quote')
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? 'bg-paper/90 py-3 shadow-[0_1px_0_rgb(21_35_63/0.08)] backdrop-blur-md' : glass ? 'bg-black/45 py-3 shadow-[0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-md' : 'py-6'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo light={!solid} />
        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  solid ? 'text-ink hover:bg-ink/5' : 'text-paper/85 hover:text-paper'
                } ${isActive ? (solid ? 'bg-ink/5' : 'text-paper after:absolute after:inset-x-4 after:-bottom-0.5 after:h-px after:bg-paper') : ''}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={site.phoneHref} className={`hidden items-center gap-2 whitespace-nowrap text-sm font-semibold md:flex lg:hidden xl:flex ${solid ? 'text-ink' : 'text-paper'}`}>
            <Phone className="h-4 w-4" /> {site.phone}
          </a>
          <Link to="/quote" className="ml-3 hidden items-center gap-1.5 rounded-full bg-brick px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brick-2 sm:inline-flex">
            Get a Quote <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
            className={`grid h-11 w-11 place-items-center rounded-full lg:hidden ${solid ? 'text-ink' : 'text-paper'}`}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mx-5 mt-3 rounded-2xl bg-white p-3 shadow-xl lg:hidden">
          {[{ to: '/', label: 'Home' }, ...nav, { to: '/quote', label: 'Get a Quote' }].map((n) => (
            <NavLink key={n.to} to={n.to} end className={({ isActive }) => `block rounded-xl px-4 py-3 font-medium ${isActive ? 'bg-paper text-brick' : 'text-ink'}`}>
              {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="blueprint-grid-dark absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <div className="grid gap-12 border-b border-paper/10 pb-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo light />
            <p className="mt-6 max-w-sm text-paper/60">
              Premium homes, engineered to perfection. Premium houses in prime locations, plus design, construction and renovation from one Colombo team.
            </p>
            <div className="mt-6 flex gap-3">
              <a href={site.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 transition hover:bg-paper hover:text-ink"><FacebookIcon /></a>
              <a href={site.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 transition hover:bg-paper hover:text-ink"><WhatsAppIcon /></a>
            </div>
          </div>
          <div className="md:col-span-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-sand">Services</h4>
            <ul className="mt-5 space-y-2.5 text-paper/70">
              {services.map((s) => (
                <li key={s.slug}><Link to={`/services#${s.slug}`} className="transition hover:text-paper">{s.title}</Link></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2">
            <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-sand">Company</h4>
            <ul className="mt-5 space-y-2.5 text-paper/70">
              {[['About us', '/about'], ['Projects', '/projects'], ['Properties', '/properties'], ['Contact', '/contact'], ['Request a quote', '/quote']].map(([l, t]) => (
                <li key={t}><Link to={t} className="transition hover:text-paper">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-sand">Visit / Call</h4>
            <ul className="mt-5 space-y-4 text-paper/70">
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brick" /><a href={site.mapLink} target="_blank" rel="noreferrer" className="transition hover:text-paper">{site.address}</a></li>
              <li className="flex gap-3"><MapIcon className="mt-0.5 h-4 w-4 shrink-0 text-brick" />Serving {site.serving}</li>
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brick" /><a href={site.phoneHref}>{site.phone}</a></li>
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brick" /><a href={`mailto:${site.email}`} className="min-w-0 [overflow-wrap:anywhere]">{site.email}</a></li>
              <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brick" />{site.hours}</li>
            </ul>
          </div>
        </div>
        <div className="select-none overflow-hidden py-6 font-display text-[18vw] leading-[0.8] tracking-tighter text-paper/[0.04] md:text-[13vw]">
          Design Homes
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-paper/10 py-6 text-sm text-paper/50 md:flex-row">
          <span>© {new Date().getFullYear()} {site.fullName}. All rights reserved.</span>
          <Link to="/admin" className="hover:text-paper">Owner login</Link>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <>
      <Header />
      <main><Outlet /></main>
      <Footer />
      <a
        href={site.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition hover:scale-105"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </>
  )
}
