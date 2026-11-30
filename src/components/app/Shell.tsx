import { Award, Bell, Building2, Calculator, Check, ChevronDown, ClipboardCheck, Database, HardHat, Inbox, LayoutGrid, MoreHorizontal, Trophy, Truck, Users, Wallet, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { alertFeed } from '@/data/alerts'
import { personas, roleLabel } from '@/data/demo'
import { jobs } from '@/data/jobs'
import type { Role } from '@/data/types'
import { flag } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { homeFor, useDemo } from '@/state'

interface NavItem {
  to: string
  label: string
  short: string
  icon: LucideIcon
  end?: boolean
}

function navFor(role: Role): NavItem[] {
  const n = {
    today: { to: '/today', label: 'Today', short: 'Today', icon: Inbox },
    overview: { to: '/overview', label: 'Overview', short: 'Overview', icon: LayoutGrid },
    commercial: { to: '/commercial', label: 'Commercial', short: 'Commercial', icon: Calculator },
    payments: { to: '/payments', label: 'Payments', short: 'Payments', icon: Wallet },
    tenders: { to: '/tenders', label: 'Tenders', short: 'Tenders', icon: Trophy },
    safety: { to: '/safety', label: 'Safety', short: 'Safety', icon: HardHat },
    quality: { to: '/quality', label: 'Quality and environment', short: 'Quality', icon: ClipboardCheck },
    subs: { to: '/subcontractors', label: 'Subcontractors', short: 'Subbies', icon: Users },
    company: { to: '/company', label: 'Company compliance', short: 'Company', icon: Award },
    hire: { to: '/hire', label: 'Hire watch', short: 'Hire', icon: Truck },
    alerts: { to: '/alerts', label: 'Alerts', short: 'Alerts', icon: Bell },
    sources: { to: '/sources', label: 'Data sources', short: 'Sources', icon: Database },
    myjob: { to: '/jobs/ifsc', label: 'My job', short: 'My job', icon: Building2 },
  } satisfies Record<string, NavItem>
  switch (role) {
    case 'director':
      return [n.today, n.overview, n.commercial, n.tenders, n.safety, n.subs, n.hire, n.alerts, n.sources]
    case 'qs':
      return [n.today, n.commercial, n.tenders, n.subs, n.hire, n.alerts, n.sources]
    case 'site':
      return [n.today, n.myjob, n.hire, n.alerts]
    case 'hs':
      return [n.today, n.safety, n.quality, n.subs, n.company, n.alerts]
    case 'office':
      return [n.today, n.payments, n.subs, n.company, n.hire, n.alerts]
  }
}

export function useUnread() {
  const { persona } = useDemo()
  return alertFeed.filter((a) => a.to.includes(persona.role) && a.hoursAgo < 48 && (persona.role !== 'site' || persona.jobs?.includes(a.jobId))).length
}

function Sidebar() {
  const { persona } = useDemo()
  const unread = useUnread()
  const items = navFor(persona.role)
  const list = persona.role === 'site' || persona.role === 'office' ? [] : persona.role === 'qs' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col bg-background lg:flex">
      <NavLink to={homeFor(persona.role)} className="flex h-[72px] shrink-0 items-center px-6" aria-label="Roccul home">
        <img src="/roccul-logo.png" alt="Roccul" className="h-10 w-auto" />
      </NavLink>
      <nav className="space-y-1 px-3">
        {items.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn('flex h-11 items-center gap-3 rounded-xl px-3.5 text-[14.5px] font-semibold transition-colors', isActive ? 'bg-primary-tint text-primary' : 'text-foreground hover:bg-muted')
            }
          >
            <n.icon className="size-[19px] shrink-0" />
            {n.label}
            {n.to === '/alerts' && unread > 0 && <span className="tnum ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1.5 text-[11px] font-bold text-white">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      {list.length > 0 && (
        <div className="mt-6 flex min-h-0 flex-1 flex-col">
          <div className="px-6 pb-2 text-[12px] font-semibold text-muted-foreground">{persona.role === 'qs' ? 'Your jobs' : 'Live jobs'}</div>
          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
            {list.map((j) => {
              const f = flag(j)
              return (
                <NavLink
                  key={j.id}
                  to={`/jobs/${j.id}`}
                  className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3.5 py-2 transition-colors', isActive ? 'bg-primary-tint text-primary' : 'hover:bg-muted')}
                >
                  <span className={cn('size-2 shrink-0 rounded-full', f === 'Behind' ? 'bg-bad' : f === 'At risk' ? 'bg-warn' : 'bg-ok')} aria-label={f} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold">{j.name}</span>
                    <span className="block truncate text-[12px] text-muted-foreground">{j.location}</span>
                  </span>
                </NavLink>
              )
            })}
          </div>
        </div>
      )}
    </aside>
  )
}

function RoleSwitcher() {
  const { persona, setRole } = useDemo()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full bg-background py-1 pl-1 pr-2.5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-[12px] font-bold text-white">{persona.initials}</span>
        <span className="hidden text-left sm:block">
          <span className="block text-[13px] font-semibold leading-tight">{persona.name}</span>
          <span className="block text-[11.5px] leading-tight text-muted-foreground">{roleLabel[persona.role]}</span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[290px]">
        <DropdownMenuLabel>View as</DropdownMenuLabel>
        {personas.map((p) => (
          <DropdownMenuItem
            key={p.role}
            onSelect={() => {
              setRole(p.role)
              navigate(homeFor(p.role))
            }}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-[12px] font-bold text-white">{p.initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold">{p.name}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{p.title}</span>
            </span>
            {p.role === persona.role && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function BottomTabs() {
  const { persona } = useDemo()
  const unread = useUnread()
  const [more, setMore] = useState(false)
  const all = navFor(persona.role)
  const main = all.length > 5 ? all.slice(0, 4) : all
  const rest = all.length > 5 ? all.slice(4) : []
  const tab = (n: NavItem, onClick?: () => void) => (
    <NavLink
      key={n.to}
      to={n.to}
      end={n.end}
      onClick={onClick}
      className={({ isActive }) => cn('relative flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-semibold transition-colors', isActive ? 'text-primary' : 'text-muted-foreground')}
    >
      <n.icon className="size-[22px]" />
      {n.short}
      {n.to === '/alerts' && unread > 0 && <span className="tnum absolute left-1/2 top-0 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[10px] font-bold text-white">{unread}</span>}
    </NavLink>
  )
  return (
    <>
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background pt-1.5 lg:hidden">
        {main.map((n) => tab(n))}
        {rest.length > 0 && (
          <button onClick={() => setMore(true)} className="flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-semibold text-muted-foreground">
            <MoreHorizontal className="size-[22px]" />
            More
          </button>
        )}
      </nav>
      <Dialog open={more} onOpenChange={setMore}>
        <DialogContent aria-describedby={undefined} className="pb-8">
          <DialogTitle className="mb-3">More</DialogTitle>
          <div className="space-y-1">
            {rest.map((n) => (
              <NavLink key={n.to} to={n.to} onClick={() => setMore(false)} className={({ isActive }) => cn('flex h-12 items-center gap-3 rounded-xl px-3.5 text-[15px] font-semibold', isActive ? 'bg-primary-tint text-primary' : 'hover:bg-muted')}>
                <n.icon className="size-5" />
                {n.label}
              </NavLink>
            ))}
          </div>
          {persona.role !== 'site' && persona.role !== 'office' && (
            <>
              <div className="mb-1.5 mt-5 text-[12px] font-semibold text-muted-foreground">Live jobs</div>
              <div className="space-y-0.5">
                {(persona.role === 'qs' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs).map((j) => (
                  <NavLink key={j.id} to={`/jobs/${j.id}`} onClick={() => setMore(false)} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-muted">
                    <span className={cn('size-2 rounded-full', flag(j) === 'Behind' ? 'bg-bad' : flag(j) === 'At risk' ? 'bg-warn' : 'bg-ok')} />
                    <span className="text-[14px] font-semibold">{j.name}</span>
                  </NavLink>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function Shell() {
  const location = useLocation()
  const { persona } = useDemo()
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-app px-4 sm:px-6 lg:h-[72px] lg:px-10">
          <NavLink to={homeFor(persona.role)} className="lg:hidden" aria-label="Roccul home">
            <img src="/roccul-logo.png" alt="Roccul" className="h-9 w-auto" />
          </NavLink>
          <div className="flex-1" />
          <RoleSwitcher />
        </header>
        <main key={location.pathname} className="page-in mx-auto w-full max-w-[1240px] flex-1 px-4 pb-28 pt-2 sm:px-6 lg:px-10 lg:pb-10">
          <Outlet />
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 text-[12px] text-subtle">
            <span>Sample data for demonstration</span>
            <span>Built by MTMN</span>
          </footer>
        </main>
      </div>
      <BottomTabs />
    </div>
  )
}
