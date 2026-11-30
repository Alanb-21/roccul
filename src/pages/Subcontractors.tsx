import { HardHat, Search, ShieldAlert, ShieldCheck, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { RequestDialog } from '@/components/app/actions'
import { PageHeader, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { dateIn, relDay } from '@/data/demo'
import { docState, isBlocked, subcontractors, type Subcontractor } from '@/data/ops'
import { jobName, useOps } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { List, Row } from './Safety'

function status(s: Subcontractor) {
  if (isBlocked(s)) return { tone: 'bad' as const, label: 'Blocked from site' }
  if (s.docs.some((d) => docState(d) === 'expired')) return { tone: 'bad' as const, label: 'Payment on hold' }
  if (s.docs.some((d) => docState(d) === 'expiring') || s.carded < s.operatives) return { tone: 'warn' as const, label: 'Needs attention' }
  return { tone: 'ok' as const, label: 'Cleared' }
}

function Detail({ s, onClose }: { s: Subcontractor; onClose: () => void }) {
  const ops = useOps()
  const [req, setReq] = useState<ReactNode>(null)
  const rams = ops.ramsList.filter((r) => r.subId === s.id)
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{s.name}</DialogTitle>
          <DialogDescription>
            {s.trade}. {s.country === 'IE' ? 'Ireland' : 'UK'}. Contact {s.contact}. On {s.jobs.map(jobName).join(', ')}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-muted p-3.5">
            <div className="text-[12.5px] text-muted-foreground">{s.country === 'IE' ? 'RCT rate set by Revenue' : 'CIS deduction rate'}</div>
            <div className="tnum mt-0.5 text-[22px] font-bold">{s.taxRate}%</div>
          </div>
          <div className="rounded-2xl bg-muted p-3.5">
            <div className="text-[12.5px] text-muted-foreground">Operatives with {s.country === 'IE' ? 'Safe Pass' : 'a CSCS card'}</div>
            <div className={cn('tnum mt-0.5 text-[22px] font-bold', s.carded < s.operatives && 'text-warn')}>
              {s.carded} of {s.operatives}
            </div>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-border rounded-2xl ring-1 ring-border">
          {s.docs.map((d) => {
            const st = docState(d)
            const key = `doc:${s.id}:${d.name}`
            return (
              <li key={d.name} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <div className="text-[14px] font-semibold">{d.name}</div>
                  <div className="text-[12.5px] text-muted-foreground">
                    {d.expiresIn === null ? 'Verified with HMRC' : st === 'expired' ? `Expired ${relDay(d.expiresIn)}` : `In date until ${dateIn(d.expiresIn)}`}
                  </div>
                </div>
                {st === 'valid' ? (
                  <Badge variant="ok">In date</Badge>
                ) : ops.requested(key) ? (
                  <Badge variant="primary">Requested</Badge>
                ) : (
                  <Button size="sm" variant={st === 'expired' ? 'default' : 'secondary'} onClick={() => setReq(<RequestDialog target={{ key, to: s.name, contact: s.contact, what: `Renewed ${d.name.toLowerCase()}`, detail: `our records show your ${d.name.toLowerCase()} ${st === 'expired' ? 'is no longer in date' : `expires on ${dateIn(d.expiresIn!)}`}.` }} onClose={() => setReq(null)} />)}>
                    Request
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
        {rams.length > 0 && (
          <div className="mt-4">
            <div className="mb-2 text-[13px] font-semibold text-muted-foreground">RAMS</div>
            <ul className="space-y-1.5">
              {rams.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted px-3.5 py-2.5 text-[13.5px]">
                  <span>
                    {r.title}, rev {r.rev}
                  </span>
                  <Badge variant={r.status === 'approved' ? 'ok' : r.status === 'review' ? 'warn' : 'bad'}>{r.status === 'approved' ? 'Approved' : r.status === 'review' ? 'In review' : 'Returned'}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
        {req}
      </DialogContent>
    </Dialog>
  )
}

export function Subcontractors() {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | 'attention'>('all')
  const [open, setOpen] = useState<Subcontractor | null>(null)
  const list = subcontractors
    .filter((s) => (s.name + s.trade).toLowerCase().includes(q.toLowerCase()))
    .filter((s) => filter === 'all' || status(s).tone !== 'ok')
    .sort((a, b) => ['bad', 'warn', 'ok'].indexOf(status(a).tone) - ['bad', 'warn', 'ok'].indexOf(status(b).tone))
  const attention = subcontractors.filter((s) => status(s).tone !== 'ok').length
  return (
    <>
      <PageHeader title="Subcontractors" lede="Every approved subcontractor with insurance, tax clearance, RCT or CIS rate, operative cards and RAMS in one place. Anyone not cleared is stopped at RealSafe sign-in and at payment." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Approved subcontractors" value={subcontractors.length} detail={`${subcontractors.filter((s) => s.country === 'IE').length} Ireland, ${subcontractors.filter((s) => s.country === 'UK').length} UK`} />
        <StatCard icon={ShieldCheck} tone="ok" label="Fully cleared" value={subcontractors.length - attention} />
        <StatCard icon={ShieldAlert} tone="bad" label="Blocked or on hold" value={subcontractors.filter((s) => status(s).tone === 'bad').length} />
        <StatCard icon={HardHat} label="Operatives on the books" value={subcontractors.reduce((t, s) => t + s.operatives, 0)} detail={`${subcontractors.reduce((t, s) => t + (s.operatives - s.carded), 0)} without an in-date card`} />
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full bg-background px-4 shadow-[var(--shadow-card)]">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or trade" className="w-full bg-transparent text-[14px] outline-none" />
        </label>
        <div className="flex gap-1 rounded-full bg-[#e9eaed] p-1">
          {(['all', 'attention'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn('rounded-full px-4 py-1.5 text-[13px] font-semibold transition', filter === f ? 'bg-background shadow-[0_1px_3px_rgba(52,54,57,0.12)]' : 'text-muted-foreground')}>
              {f === 'all' ? 'All' : `Needs attention (${attention})`}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <List>
          {list.map((s) => {
            const st = status(s)
            return (
              <Row
                key={s.id}
                onClick={() => setOpen(s)}
                icon={st.tone === 'ok' ? ShieldCheck : ShieldAlert}
                tone={st.tone}
                title={s.name}
                meta={`${s.trade}. ${s.jobs.map(jobName).join(', ')}. ${s.country === 'IE' ? 'RCT' : 'CIS'} ${s.taxRate}%.`}
                right={<Badge variant={st.tone}>{st.label}</Badge>}
              />
            )
          })}
        </List>
      </div>
      {open && <Detail s={open} onClose={() => setOpen(null)} />}
    </>
  )
}
