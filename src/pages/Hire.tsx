import { Check, Mail, Truck } from 'lucide-react'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { Fresh, PageHeader, SectionTitle, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { fmtDate, GBP_TO_EUR, money, NOW, toEur } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById, jobs } from '@/data/jobs'
import type { HireItem } from '@/data/types'
import { currencyOf, hireOverdueTotal, hireStats } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

function OffHireDialog({ h, onClose }: { h: HireItem | null; onClose: () => void }) {
  const { persona, requestOffHire } = useDemo()
  if (!h) return null
  const j = jobById(h.jobId)
  const from = persona.name
  return (
    <Dialog open={!!h} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request off-hire</DialogTitle>
          <DialogDescription>Sent from your Outlook to {h.supplier}. The item stays on this list until the supplier confirms collection.</DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-muted p-4 text-[14px]">
          <div className="grid grid-cols-[56px_1fr] gap-y-1.5 text-[13px]">
            <span className="text-muted-foreground">To</span>
            <span className="font-medium">{h.supplier}, hire desk</span>
            <span className="text-muted-foreground">From</span>
            <span className="font-medium">{from}, Roccul</span>
            <span className="text-muted-foreground">Subject</span>
            <span className="font-medium">Off-hire request, {h.ref}</span>
          </div>
          <div className="mt-3 border-t border-border pt-3 leading-relaxed">
            Please off-hire the item below from today, {fmtDate(NOW, true)}, and arrange collection.
            <div className="mt-2 rounded-xl bg-background p-3 text-[13.5px]">
              <div className="font-semibold">{h.item}</div>
              <div className="text-muted-foreground">
                Reference {h.ref}. On hire since {fmtDate(hireStats(h).started, true)}.
              </div>
              <div className="mt-1 text-muted-foreground">
                Site: {j.name}, {j.location}. Site contact: {j.siteManager}.
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              requestOffHire(h.id)
              toast.success(`Off-hire request sent to ${h.supplier}`, { description: `${h.item}, ${j.name}. Reference ${h.ref}.` })
              onClose()
            }}
          >
            <Mail /> Send request
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function HireList({ items, showJob = true }: { items: HireItem[]; showJob?: boolean }) {
  const { offHire } = useDemo()
  const [open, setOpen] = useState<HireItem | null>(null)
  const sorted = [...items].sort((a, b) => hireStats(b).overdueDays - hireStats(a).overdueDays || b.startedDaysAgo - a.startedDaysAgo)
  return (
    <>
      <Card className="overflow-hidden">
        <ul className="divide-y divide-border">
          {sorted.map((h) => {
            const s = hireStats(h)
            const c = currencyOf(h)
            const requested = offHire[h.id]
            return (
              <li key={h.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4">
                <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', s.overdue ? 'bg-bad-tint text-bad' : 'bg-muted text-muted-foreground')}>
                  <Truck className="size-5" />
                </span>
                <div className="min-w-[200px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold">{h.item}</span>
                    {s.overdue && <Badge variant="bad">{s.overdueDays} days past off-hire</Badge>}
                  </div>
                  <div className="mt-0.5 text-[13px] text-muted-foreground">
                    {h.supplier}
                    {showJob && <>. {jobById(h.jobId).name}</>}. {h.ref}
                  </div>
                </div>
                <div className="grid w-full grid-cols-3 gap-4 text-[13px] sm:w-auto sm:min-w-[330px]">
                  <div>
                    <div className="text-muted-foreground">On hire</div>
                    <div className="tnum font-semibold">{s.daysOn} days</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Due back</div>
                    <div className={cn('tnum font-semibold', s.overdue && 'text-bad')}>{fmtDate(s.expectedOff)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Cost to date</div>
                    <div className="tnum font-semibold">{money(s.costToDate, c)}</div>
                  </div>
                </div>
                <div className="flex w-full justify-start sm:w-[150px] sm:justify-end">
                  {requested ? (
                    <Badge variant="ok" className="py-1.5">
                      <Check className="size-3.5" /> Off-hire requested
                    </Badge>
                  ) : (
                    <Button size="sm" variant={s.overdue ? 'default' : 'secondary'} onClick={() => setOpen(h)}>
                      Request off-hire
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
      <OffHireDialog h={open} onClose={() => setOpen(null)} />
    </>
  )
}

export function Hire() {
  const { persona, offHire } = useDemo()
  const scope = persona.role === 'site' ? hireItems.filter((h) => persona.jobs?.includes(h.jobId)) : hireItems
  const od = hireOverdueTotal(scope)
  const requested = scope.filter((h) => offHire[h.id]).length
  const weekly = scope.reduce((s, h) => s + toEur(h.weeklyRate, currencyOf(h)), 0)
  const chart = jobs
    .filter((j) => scope.some((h) => h.jobId === j.id))
    .map((j) => {
      const items = scope.filter((h) => h.jobId === j.id)
      const sum = (f: (h: HireItem) => boolean) => Math.round(items.filter(f).reduce((s, h) => s + toEur(h.weeklyRate, j.currency), 0))
      return { name: j.name.replace(/ (office|HQ) .*/, '').replace(' CAT A', ''), within: sum((h) => !hireStats(h).overdue), past: sum((h) => hireStats(h).overdue) }
    })
  return (
    <>
      <PageHeader
        title={persona.role === 'site' ? 'Hire on your job' : 'Hire watch'}
        lede="Everything on hire, read from the HSS Hire, Speedy Hire and Liffey Plant Hire statements each morning. Items past their expected off-hire date come first."
      />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <StatCard icon={Truck} tone="bad" label="Past expected off-hire" value={od.count} detail={`${money(od.eur)} spent since they were due back${requested ? `. ${requested} requested` : ''}`} fresh={<Fresh source="Hire records" hoursAgo={3} />} />
        <StatCard icon={Truck} label="Items on hire" value={scope.length} detail={`Across ${new Set(scope.map((h) => h.jobId)).size} ${persona.role === 'site' ? 'job' : 'jobs'}`} fresh={<Fresh source="Hire records" hoursAgo={3} />} />
        <StatCard icon={Truck} label="Weekly hire spend" value={money(weekly)} detail="At current weekly rates" fresh={<Fresh source="Hire records" hoursAgo={3} />} />
      </div>
      {persona.role !== 'site' && <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Totals in euro. UK items converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>}

      <section className="mt-9">
        <SectionTitle>On hire now</SectionTitle>
        <HireList items={scope} showJob={persona.role !== 'site'} />
      </section>

      {persona.role !== 'site' && (
        <section className="mt-9">
          <SectionTitle aside={<Fresh source="Hire records" hoursAgo={3} />}>Weekly hire spend by job</SectionTitle>
          <Card className="p-5">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#eceef0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#343639' }} tickLine={false} axisLine={false} interval={0} />
                  <YAxis tick={{ fontSize: 12, fill: '#6b7177' }} tickLine={false} axisLine={false} tickFormatter={(v) => `€${v}`} width={52} />
                  <Tooltip cursor={{ fill: '#f4f5f7' }} formatter={(v) => `€${Number(v).toLocaleString('en-IE')} a week`} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px -8px rgba(52,54,57,.25)', fontSize: 13 }} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" iconSize={8} />
                  <Bar dataKey="within" name="Within hire period" stackId="a" fill="#0000FE" />
                  <Bar dataKey="past" name="Past expected off-hire" stackId="a" fill="#C0142B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>
      )}
    </>
  )
}
