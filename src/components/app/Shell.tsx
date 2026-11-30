import { Bell, Calculator, Check, ChevronDown, Database, FileBarChart, FileText, HardHat, LayoutDashboard, Lock, Menu, ShieldCheck, ClipboardCheck, Truck, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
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
  icon: LucideIcon
  end?: boolean
}

function navFor(role: Role): NavItem[] {
  if (role === 'site')
    return [
      { to: '/jobs/ifsc', label: 'My job', icon: HardHat },
      { to: '/hire', label: 'Hire', icon: Truck },
      { to: '/alerts', label: 'Alerts', icon: Bell },
    ]
  const all: NavItem[] = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/commercial', label: 'Commercial', icon: Calculator },
    { to: '/hire', label: 'Hire watch', icon: Truck },
    { to: '/alerts', label: 'Alerts', icon: Bell },
    { to: '/sources', label: 'Data sources', icon: Database },
  ]
  if (role === 'qs') return [all[1], all[0], all[2], all[3], all[4]]
  return all
}

const NEXT_MODULES: { id: string; label: string; icon: LucideIcon; body: string }[] = [
  {
    id: 'safety',
    label: 'Safety and compliance records',
    icon: ShieldCheck,
    body: 'Keeps the records that sit around safety in one place: subcontractor certificates and insurance, toolbox talk sign-offs and handover packs, linked to each job. RealSafe stays as the safety system. This would hold the paperwork that surrounds it and flag anything due to expire.',
  },
  {
    id: 'risk',
    label: 'AI-assisted risk assessments',
    icon: ClipboardCheck,
    body: 'Drafts a first version of a risk assessment from the job details, the programme stage and past assessments, for the site manager to check, change and sign. It would work alongside RealSafe, not replace it, and nothing is issued without a person approving it.',
  },
  {
    id: 'reporting',
    label: 'Reporting',
    icon: FileBarChart,
    body: 'Builds the monthly board report and client progress reports from the same live figures used on the overview, so nobody rebuilds them in Excel. Client versions leave out cost and margin.',
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
    body: 'Finds drawings, RFIs, O&M manuals and handover documents across SharePoint and Procore from one search, and shows which revision is current on each job.',
  },
]

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { persona } = useDemo()
  const items = navFor(persona.role)
  const [module, setModule] = useState<(typeof NEXT_MODULES)[number] | null>(null)
  const visibleJobs = persona.role === 'site' ? [] : persona.role === 'qs' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs
  return (
    <nav className="flex h-full flex-col overflow-y-auto px-3 py-4">
      <div className="space-y-0.5">
        {items.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex h-9 items-center gap-3 rounded-sm px-3 text-[14px] font-medium transition-colors',
                isActive ? 'bg-primary-tint text-primary' : 'text-foreground hover:bg-muted',
              )
            }
          >
            <n.icon className="size-4 shrink-0" />
            {n.label}
          </NavLink>
        ))}
      </div>
      {visibleJobs.length > 0 && (
        <div className="mt-6">
          <div className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">{persona.role === 'qs' ? 'Your jobs' : 'Live jobs'}</div>
          <div className="space-y-0.5">
            {visibleJobs.map((j) => {
              const f = flag(j)
              return (
                <NavLink
                  key={j.id}
                  to={`/jobs/${j.id}`}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn('flex items-center gap-2.5 rounded-sm px-3 py-1.5 text-[13px] transition-colors', isActive ? 'bg-primary-tint text-primary' : 'text-foreground hover:bg-muted')
                  }
                >
                  <span className={cn('size-2 shrink-0', f === 'Behind' ? 'bg-bad' : f === 'At risk' ? 'bg-warn' : 'bg-ok')} aria-label={f} />
                  <span className="truncate">{j.name}</span>
                </NavLink>
              )
            })}
          </div>
        </div>
      )}
      <div className="mt-6">
        <div className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-subtle">Available as the system grows</div>
        <div className="space-y-0.5">
          {NEXT_MODULES.map((m) => (
            <button
              key={m.id}
              onClick={() => setModule(m)}
              className="flex w-full items-center gap-3 rounded-sm px-3 py-1.5 text-left text-[13px] text-subtle transition-colors hover:bg-muted hover:text-muted-foreground"
            >
              <m.icon className="size-4 shrink-0" />
              <span className="flex-1">{m.label}</span>
              <Lock className="size-3 shrink-0" />
            </button>
          ))}
        </div>
      </div>
      <Dialog open={!!module} onOpenChange={(o) => !o && setModule(null)}>
        <DialogContent>
          {module && (
            <>
              <DialogHeader>
                <div className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Available as the system grows</div>
                <DialogTitle>{module.label}</DialogTitle>
                <DialogDescription className="pt-1 text-[14px] leading-relaxed text-foreground">{module.body}</DialogDescription>
              </DialogHeader>
              <p className="text-[13px] text-muted-foreground">Not part of this first phase. It can be added later on the same data.</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </nav>
  )
}

function RoleSwitcher() {
  const { persona, setRole } = useDemo()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-sm border border-border px-2 py-1.5 text-left hover:bg-muted sm:px-2.5">
        <span className="grid size-7 shrink-0 place-items-center bg-primary text-[12px] font-semibold text-white">{persona.initials}</span>
        <span className="hidden min-w-0 sm:block">
          <span className="block text-[13px] font-semibold leading-tight">{persona.name}</span>
          <span className="block text-[11.5px] leading-tight text-muted-foreground">{roleLabel[persona.role]}</span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[280px]">
        <DropdownMenuLabel>View as</DropdownMenuLabel>
        {personas.map((p) => (
          <DropdownMenuItem
            key={p.role}
            onSelect={() => {
              setRole(p.role)
              navigate(homeFor(p.role))
            }}
          >
            <span className="grid size-7 shrink-0 place-items-center bg-primary text-[12px] font-semibold text-white">{p.initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold">
                {p.name} <span className="font-normal text-muted-foreground">({roleLabel[p.role]})</span>
              </span>
              <span className="block truncate text-[12px] text-muted-foreground">{p.title}</span>
            </span>
            {p.role === persona.role && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Shell() {
  const [open, setOpen] = useState(false)
  const { persona } = useDemo()
  const location = useLocation()
  const unread = alertFeed.filter((a) => a.to.includes(persona.role) && a.hoursAgo < 48).length
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background px-3 sm:px-5">
        <button className="grid size-9 place-items-center rounded-sm hover:bg-muted xl:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <NavLink to={homeFor(persona.role)} className="flex items-center" aria-label="Roccul home">
          <img src="/roccul-logo.png" alt="Roccul" className="h-8 w-auto sm:h-9" />
        </NavLink>
        <span className="ml-1 hidden border-l border-border pl-4 text-[13px] text-muted-foreground md:block">Programme and commercials, all live jobs</span>
        <div className="flex-1" />
        <NavLink to="/alerts" className="relative grid size-9 place-items-center rounded-sm hover:bg-muted" aria-label={`Alerts, ${unread} new`}>
          <Bell className="size-[18px]" />
          {unread > 0 && <span className="tnum absolute right-1 top-1 grid min-w-4 place-items-center bg-bad px-1 text-[10px] font-semibold leading-4 text-white">{unread}</span>}
        </NavLink>
        <RoleSwitcher />
      </header>
      <div className="flex flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] w-64 shrink-0 border-r border-border xl:block">
          <Nav />
        </aside>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent>
            <div className="flex h-14 items-center border-b border-border px-4">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <img src="/roccul-logo.png" alt="Roccul" className="h-8 w-auto" />
            </div>
            <Nav onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="flex min-w-0 flex-1 flex-col">
          <main key={location.pathname} className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-[12px] text-muted-foreground sm:px-6 lg:px-8">
            <span>Sample data for demonstration. Procore, Microsoft Project, SharePoint, Excel, Outlook and Teams stay in place.</span>
            <span>Built by MTMN</span>
          </footer>
        </div>
      </div>
    </div>
  )
}
