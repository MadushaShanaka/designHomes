import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Building2, ExternalLink, FolderKanban, Inbox, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react'
import { LogoMark } from '../../components/ui'
import { getRequests } from '../../lib/demoStore'
import { site } from '../../data/site'

const AUTH = 'dh-demo-admin'
export const isAuthed = () => { try { return sessionStorage.getItem(AUTH) === '1' } catch { return false } }
const setAuthed = (v: boolean) => { try { v ? sessionStorage.setItem(AUTH, '1') : sessionStorage.removeItem(AUTH) } catch { /* ignore */ } }

export function AdminLogin() {
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=75" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="blueprint-grid-dark absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-12 text-paper">
          <Link to="/" className="flex items-center gap-3"><LogoMark /><span className="font-display text-xl">Design Homes</span></Link>
          <div>
            <h1 className="font-display text-5xl leading-tight">Owner portal</h1>
            <p className="mt-4 max-w-md text-paper/70">Manage quotation requests, publish new projects and update listings, all without touching code.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form
          className="w-full max-w-sm"
          onSubmit={(e) => { e.preventDefault(); setLoading(true); setTimeout(() => { setAuthed(true); nav('/admin/dashboard') }, 600) }}
        >
          <div className="mb-8 lg:hidden"><LogoMark className="h-12 w-auto" /></div>
          <h2 className="font-display text-3xl">Sign in</h2>
          <p className="mt-2 text-sm text-muted">Demo mode: any email and password will work.</p>
          <div className="mt-8 space-y-4">
            <div><label className="label">Email</label><input required type="email" className="field" defaultValue={site.email} /></div>
            <div><label className="label">Password</label><input required type="password" className="field" defaultValue="demo-password" /></div>
          </div>
          <button className="mt-6 w-full rounded-xl bg-ink py-3.5 font-semibold text-paper transition hover:bg-ink-2">{loading ? 'Signing in…' : 'Sign in'}</button>
          <Link to="/" className="mt-6 block text-center text-sm text-muted hover:text-ink">← Back to website</Link>
        </form>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const newCount = getRequests().filter((r) => r.status === 'New').length
  const items = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/requests', label: 'Quotes & enquiries', icon: Inbox, badge: newCount },
    { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { to: '/admin/properties', label: 'Properties', icon: Building2 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ]
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-6 text-paper">
        <LogoMark className="h-7 w-auto" />
        <div className="leading-tight"><div className="font-display text-lg">Design Homes</div><div className="font-mono text-[0.6rem] uppercase tracking-widest text-paper/50">Owner portal</div></div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-paper text-ink' : 'text-paper/70 hover:bg-paper/10 hover:text-paper'}`}>
            <i.icon className="h-[18px] w-[18px]" />
            <span className="flex-1">{i.label}</span>
            {!!i.badge && <span className="rounded-full bg-brick px-2 py-0.5 text-[0.65rem] font-bold text-white">{i.badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-paper/10 p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-paper/70 hover:bg-paper/10 hover:text-paper"><ExternalLink className="h-[18px] w-[18px]" />View website</Link>
        <button onClick={() => { setAuthed(false); nav('/admin') }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-paper/70 hover:bg-paper/10 hover:text-paper"><LogOut className="h-[18px] w-[18px]" />Sign out</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f7f5f1]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-ink lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-ink/50" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/85 px-5 py-3.5 backdrop-blur md:px-8">
          <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(true)}>{open ? <X /> : <Menu />}</button>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Demo preview, changes are not saved to a server</span>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-sm sm:block"><div className="font-semibold">Owner</div><div className="text-xs text-muted">{site.email}</div></div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brick text-sm font-bold text-white">DH</span>
          </div>
        </header>
        <main className="p-5 md:p-8"><Outlet /></main>
      </div>
    </div>
  )
}

export function AdminTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-display text-3xl md:text-4xl">{title}</h1>{sub && <p className="mt-1 text-muted">{sub}</p>}</div>
      {action}
    </div>
  )
}
