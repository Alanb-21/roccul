import { Check } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { Muted, PageHeader, SectionTitle, SourceTag, StatTile } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { fmtDate, GBP_TO_EUR, money, toEur } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById, jobs } from '@/data/jobs'
import type { HireItem } from '@/data/types'
import { currencyOf, hireOverdueTotal, hireStats } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

function OffHireButton({ h }: { h: HireItem }) {
  const { offHire, requestOffHire } = useDemo()
  if (offHire[h.id])
    return (
      <Badge variant="outline" className="gap-1 font-medium text-ok">
        <Check className="size-3" /> Requested
      </Badge>
    )
  return (
    <Button
      size="sm"
      variant={hireStats(h).overdue ? 'default' : 'outline'}
      onClick={(e) => {
        e.stopPropagation()
        requestOffHire(h.id)
        toast.success(`Off-hire requested with ${h.supplier}`, { description: `${h.item}, ${jobById(h.jobId).name}. Reference ${h.ref}. Demo only, nothing was sent.` })
      }}
    >
      Request off-hire
    </Button>
  )
}

export function HireTable({ items, showJob = true }: { items: HireItem[]; showJob?: boolean }) {
  const sorted = [...items].sort((a, b) => hireStats(b).overdueDays - hireStats(a).overdueDays)
  return (
    <>
      <Card className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              {showJob && <TableHead>Job</TableHead>}
              <TableHead>Supplier</TableHead>
              <TableHead>On hire from</TableHead>
              <TableHead>Expected off-hire</TableHead>
              <TableHead className="text-right">Days on hire</TableHead>
              <TableHead className="text-right">Cost to date</TableHead>
              <TableHead className="text-right"> </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((h) => {
              const s = hireStats(h)
              const c = currencyOf(h)
              return (
                <TableRow key={h.id} className={cn(s.overdue && 'bg-warn-tint/50')}>
                  <TableCell>
                    <div className="font-semibold">{h.item}</div>
                    <div className="text-[12px] text-muted-foreground">
                      {h.ref}. {money(h.weeklyRate, c)} a week
                    </div>
                  </TableCell>
                  {showJob && <TableCell className="text-[13px]">{jobById(h.jobId).name}</TableCell>}
                  <TableCell className="text-[13px]">{h.supplier}</TableCell>
                  <TableCell className="tnum text-[13px]">{fmtDate(s.started)}</TableCell>
                  <TableCell>
                    <div className="tnum text-[13px]">{fmtDate(s.expectedOff)}</div>
                    {s.overdue && <Badge variant="bad" className="mt-1">{s.overdueDays} days past</Badge>}
                  </TableCell>
                  <TableCell className="tnum text-right font-semibold">{s.daysOn}</TableCell>
                  <TableCell className="tnum text-right">
                    <div>{money(s.costToDate, c)}</div>
                    {s.overdue && <div className="text-[12px] text-bad">{money(s.overdueCost, c)} since due back</div>}
                  </TableCell>
                  <TableCell className="text-right">
                    <OffHireButton h={h} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>
      <div className="space-y-2 lg:hidden">
        {sorted.map((h) => {
          const s = hireStats(h)
          const c = currencyOf(h)
          return (
            <div key={h.id} className={cn('border border-border px-4 py-3', s.overdue && 'border-l-4 border-l-bad')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold">{h.item}</div>
                  <div className="text-[12.5px] text-muted-foreground">
                    {h.supplier}
                    {showJob && `. ${jobById(h.jobId).name}`}
                  </div>
                </div>
                {s.overdue && <Badge variant="bad">{s.overdueDays} days past</Badge>}
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-[13px]">
                <div>
                  <div className="text-muted-foreground">On hire</div>
                  <div className="tnum font-semibold">{s.daysOn} days</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Due back</div>
                  <div className="tnum">{fmtDate(s.expectedOff)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Cost to date</div>
                  <div className="tnum">{money(s.costToDate, c)}</div>
                </div>
              </div>
              <div className="mt-3">
                <OffHireButton h={h} />
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

export function Hire() {
  const { persona } = useDemo()
  const scope = persona.role === 'site' ? hireItems.filter((h) => persona.jobs?.includes(h.jobId)) : hireItems
  const od = hireOverdueTotal(scope)
  const weekly = scope.reduce((s, h) => s + toEur(h.weeklyRate, currencyOf(h)), 0)
  const chartJobs = persona.role === 'site' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs
  const chart = chartJobs.map((j) => {
    const items = scope.filter((h) => h.jobId === j.id)
    const within = items.filter((h) => !hireStats(h).overdue).reduce((s, h) => s + toEur(h.weeklyRate, j.currency), 0)
    const past = items.filter((h) => hireStats(h).overdue).reduce((s, h) => s + toEur(h.weeklyRate, j.currency), 0)
    return { name: j.name.replace(/ (office|HQ) .*/, '').replace(' CAT A', ''), within: Math.round(within), past: Math.round(past) }
  })
  return (
    <>
      <PageHeader
        title={persona.role === 'site' ? 'Hire on your job' : 'Equipment hire watch'}
        lede="Every item on hire, from the HSS Hire, Speedy Hire and Liffey Plant Hire statements. Anything past its expected off-hire date is flagged so it can go back before the next bill."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatTile label="Items on hire" value={scope.length} detail={`Across ${new Set(scope.map((h) => h.jobId)).size} ${persona.role === 'site' ? 'job' : 'jobs'}`} source={<SourceTag source="Hire records" hoursAgo={3} />} />
        <StatTile label="Past expected off-hire" value={od.count} tone="bad" detail={`${money(od.eur)} spent since they were due back`} source={<SourceTag source="Hire records" hoursAgo={3} />} />
        <StatTile label="Weekly hire spend" value={money(weekly)} detail="Current weekly rate of everything on hire" source={<SourceTag source="Hire records" hoursAgo={3} />} />
      </div>
      <p className="mt-2 text-[12px] text-muted-foreground">Euro totals. UK items converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>

      <section className="mt-8">
        <SectionTitle aside={<Muted>Sorted by days past off-hire</Muted>}>On hire now</SectionTitle>
        <HireTable items={scope} showJob={persona.role !== 'site'} />
      </section>

      {persona.role !== 'site' && (
        <section className="mt-8">
          <SectionTitle aside={<SourceTag source="Hire records" hoursAgo={3} />}>Weekly hire spend by job</SectionTitle>
          <Card>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#dfe1e3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#343639' }} tickLine={false} axisLine={{ stroke: '#9DA6AB' }} interval={0} />
                    <YAxis tick={{ fontSize: 12, fill: '#6b7177' }} tickLine={false} axisLine={false} tickFormatter={(v) => `€${v}`} width={56} />
                    <Tooltip cursor={{ fill: '#F0F0F1' }} formatter={(v) => `€${Number(v).toLocaleString('en-IE')} a week`} contentStyle={{ borderRadius: 2, borderColor: '#dfe1e3', fontSize: 13 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} iconType="square" />
                    <Bar dataKey="within" name="Within hire period" stackId="a" fill="#0000FE" />
                    <Bar dataKey="past" name="Past expected off-hire" stackId="a" fill="#C0142B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </>
  )
}
