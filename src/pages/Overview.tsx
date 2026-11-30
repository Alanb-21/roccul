import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { FlagBadge, Muted, PageHeader, SectionTitle, SourceTag, StageTag, StatTile, Variance } from '@/components/app/bits'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { dateAgo, GBP_TO_EUR, money, NOW, pct } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById, jobs } from '@/data/jobs'
import type { Job } from '@/data/types'
import { flag, hireOverdueTotal, hireStats, margin, portfolio } from '@/lib/calc'
import { cn } from '@/lib/utils'

export function MarginCell({ j }: { j: Job }) {
  const m = margin(j)
  const d = m - j.previousMargin
  const Icon = Math.abs(d) < 0.15 ? ArrowRight : d > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold tnum', m < 8 ? 'text-bad' : 'text-foreground')}>
      {pct(m)}
      <Icon className={cn('size-3.5', d < -0.15 ? 'text-bad' : d > 0.15 ? 'text-ok' : 'text-subtle')} aria-label={`Was ${pct(j.previousMargin)}`} />
    </span>
  )
}

export function ProgrammeSource({ j }: { j: Job }) {
  return j.varianceSource === 'daily log' ? (
    <SourceTag source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
  ) : (
    <SourceTag source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />
  )
}

export function needsAttention() {
  const ifsc = jobById('ifsc')
  const man = jobById('manchester')
  const leeds = jobById('leeds')
  const lead = hireItems.find((h) => h.id === 'h4')!
  const ls = hireStats(lead)
  return [
    {
      id: 'ifsc',
      tone: 'bad' as const,
      text: `IFSC office fit-out: ceilings running 6 days behind, noted in the Procore daily log on ${dateAgo(4)}. The programme has not been updated in ${ifsc.programmeUpdatedDaysAgo} days.`,
      to: '/jobs/ifsc',
      action: 'Open programme',
    },
    {
      id: 'man',
      tone: 'warn' as const,
      text: `Manchester office fit-out: forecast margin down from ${pct(man.previousMargin)} to ${pct(margin(man))} at the QS P&L saved on ${dateAgo(man.plUpdatedDaysAgo)}. Ceilings and preliminaries over budget.`,
      to: '/jobs/manchester?tab=commercial',
      action: 'Open commercials',
    },
    {
      id: 'lead',
      tone: 'warn' as const,
      text: `Grand Canal Dock CAT A: 110V extension lead from HSS Hire on hire ${ls.daysOn} days, ${ls.overdueDays} days past its expected off-hire date.`,
      to: '/hire',
      action: 'Open hire watch',
    },
    {
      id: 'ifsc-pl',
      tone: 'warn' as const,
      text: `IFSC office fit-out: QS P&L last saved on ${dateAgo(ifsc.plUpdatedDaysAgo)}, ${ifsc.plUpdatedDaysAgo} days ago. The forecast may not include the ceilings delay.`,
      to: '/jobs/ifsc?tab=commercial',
      action: 'Open commercials',
    },
    {
      id: 'leeds',
      tone: 'warn' as const,
      text: `Leeds HQ refurbishment: programme not updated in Procore for ${leeds.programmeUpdatedDaysAgo} days, and forecast margin at ${pct(margin(leeds))} after the reception joinery rework.`,
      to: '/jobs/leeds',
      action: 'Open job',
    },
  ]
}

export function NeedsList({ items }: { items: ReturnType<typeof needsAttention> }) {
  return (
    <Card>
      <ul className="divide-y divide-border">
        {items.map((n) => (
          <li key={n.id}>
            <Link to={n.to} className="group flex items-start gap-3 px-5 py-3.5 hover:bg-muted">
              <span className={cn('mt-1.5 size-2 shrink-0', n.tone === 'bad' ? 'bg-bad' : 'bg-warn')} />
              <span className="flex-1 text-[14px] leading-relaxed">{n.text}</span>
              <span className="hidden shrink-0 items-center gap-1 pt-0.5 text-[13px] font-medium text-primary sm:inline-flex">
                {n.action}
                <ChevronRight className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function Overview() {
  const navigate = useNavigate()
  const p = portfolio()
  const hire = hireOverdueTotal()
  const freshestPl = Math.min(...jobs.map((j) => j.plUpdatedDaysAgo))
  const today = NOW.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <>
      <PageHeader
        eyebrow={today}
        title="All live jobs"
        lede="Programme status and commercial figures for every live job on one screen, read from Procore and the QS P&Ls on SharePoint. Each figure shows where it came from and how old it is."
      />

      <div className="grid gap-3 md:grid-cols-3">
        <StatTile
          label="Jobs behind programme"
          value={`${p.behind.length} of ${jobs.length}`}
          tone="bad"
          detail={<>IFSC 6 days, Manchester 3 days, Leeds 1 day. IFSC picked up from the daily log, not the programme.</>}
          source={<SourceTag source="Procore" hoursAgo={0.2} />}
        />
        <StatTile
          label="Forecast margin, all live jobs"
          value={pct(p.margin)}
          tone="warn"
          detail={<>On {money(p.revenue, 'EUR', true)} of contract value including variations. Two jobs under 8%.</>}
          source={<SourceTag source="Procore and QS P&Ls" hoursAgo={freshestPl * 24} />}
        />
        <StatTile
          label="Hire past expected off-hire"
          value={money(hire.eur)}
          tone="warn"
          detail={<>{hire.count} items across {new Set(hireItems.filter((h) => hireStats(h).overdue).map((h) => h.jobId)).size} jobs, spent since each item was due back.</>}
          source={<SourceTag source="Hire records" hoursAgo={3} />}
        />
      </div>
      <p className="mt-2 text-[12px] text-muted-foreground">Totals in euro. UK jobs converted at an approximate rate of £1 = €{GBP_TO_EUR.toFixed(2)}. Job figures below are in each job's own currency.</p>

      <section className="mt-8">
        <SectionTitle aside={<Muted>Click a job for programme, commercials and hire</Muted>}>Live jobs</SectionTitle>
        <Card className="hidden xl:block">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Job</TableHead>
                <TableHead>Current stage</TableHead>
                <TableHead>Programme</TableHead>
                <TableHead className="text-right">Contract value</TableHead>
                <TableHead className="text-right">Cost to date</TableHead>
                <TableHead className="text-right">Forecast margin</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((j) => (
                <TableRow key={j.id} className="cursor-pointer hover:bg-muted" onClick={() => navigate(`/jobs/${j.id}`)}>
                  <TableCell className="min-w-[210px]">
                    <Link to={`/jobs/${j.id}`} className="font-semibold hover:text-primary" onClick={(e) => e.stopPropagation()}>
                      {j.name}
                    </Link>
                    <div className="text-[12.5px] text-muted-foreground">{j.location}</div>
                  </TableCell>
                  <TableCell>
                    <StageTag>{j.stage}</StageTag>
                  </TableCell>
                  <TableCell className="min-w-[200px]">
                    <Variance days={j.daysVariance} />
                    <div className="mt-1">
                      <ProgrammeSource j={j} />
                    </div>
                  </TableCell>
                  <TableCell className="tnum text-right">{money(j.contractValue, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(j.costToDate, j.currency)}</TableCell>
                  <TableCell className="text-right">
                    <MarginCell j={j} />
                    <div className="mt-1">
                      <SourceTag source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} stale={j.plUpdatedDaysAgo > 28} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <FlagBadge flag={flag(j)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <div className="grid gap-2 md:grid-cols-2 xl:hidden">
          {jobs.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}`} className="block border border-border px-4 py-3 hover:bg-muted">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold">{j.name}</div>
                  <div className="text-[12.5px] text-muted-foreground">{j.location}</div>
                </div>
                <FlagBadge flag={flag(j)} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                <div>
                  <div className="text-muted-foreground">Stage</div>
                  <div className="font-medium">{j.stage}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Programme</div>
                  <Variance days={j.daysVariance} />
                </div>
                <div>
                  <div className="text-muted-foreground">Contract value</div>
                  <div className="tnum font-medium">{money(j.contractValue, j.currency)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Forecast margin</div>
                  <MarginCell j={j} />
                </div>
                <div>
                  <div className="text-muted-foreground">Cost to date</div>
                  <div className="tnum font-medium">{money(j.costToDate, j.currency)}</div>
                </div>
              </div>
              <div className="mt-2 flex flex-col gap-1">
                <ProgrammeSource j={j} />
                <SourceTag source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} stale={j.plUpdatedDaysAgo > 28} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle aside={<Muted>Each one opens where it can be dealt with</Muted>}>Needs attention</SectionTitle>
        <NeedsList items={needsAttention()} />
      </section>
    </>
  )
}
