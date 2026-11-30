import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarClock, ChevronRight, Coins, FileSpreadsheet, TrendingDown, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FlagBadge, Fresh, PageHeader, SectionTitle, StageTag, StatCard, Variance } from '@/components/app/bits'
import { Card } from '@/components/ui/card'
import { dateAgo, GBP_TO_EUR, money, NOW, pct } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById, jobs } from '@/data/jobs'
import type { Job } from '@/data/types'
import { flag, hireOverdueTotal, hireStats, margin, portfolio } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

export function MarginCell({ j, className }: { j: Job; className?: string }) {
  const m = margin(j)
  const d = m - j.previousMargin
  const Icon = Math.abs(d) < 0.15 ? ArrowRight : d > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold tnum', m < 8 ? 'text-bad' : 'text-foreground', className)}>
      {pct(m)}
      <Icon className={cn('size-3.5', d < -0.15 ? 'text-bad' : d > 0.15 ? 'text-ok' : 'text-subtle')} aria-label={`Was ${pct(j.previousMargin)}`} />
    </span>
  )
}

export function ProgrammeFresh({ j }: { j: Job }) {
  return j.varianceSource === 'daily log' ? (
    <Fresh source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
  ) : (
    <Fresh source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />
  )
}

export const PlFresh = ({ j }: { j: Job }) => <Fresh source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} stale={j.plUpdatedDaysAgo > 28} />

export function needsAttention() {
  const ifsc = jobById('ifsc')
  const man = jobById('manchester')
  const leeds = jobById('leeds')
  const ls = hireStats(hireItems.find((h) => h.id === 'h4')!)
  return [
    {
      id: 'ifsc',
      icon: CalendarClock,
      tone: 'bad' as const,
      title: 'IFSC office fit-out',
      text: `Ceilings running 6 days behind, noted in the Procore daily log on ${dateAgo(4)}. The programme has not been updated in ${ifsc.programmeUpdatedDaysAgo} days.`,
      to: '/jobs/ifsc',
    },
    {
      id: 'man',
      icon: TrendingDown,
      tone: 'bad' as const,
      title: 'Manchester office fit-out',
      text: `Forecast margin down from ${pct(man.previousMargin)} to ${pct(margin(man))} at the QS P&L saved on ${dateAgo(man.plUpdatedDaysAgo)}. Ceilings and preliminaries over budget.`,
      to: '/jobs/manchester?tab=commercial',
    },
    {
      id: 'lead',
      icon: Truck,
      tone: 'warn' as const,
      title: 'Grand Canal Dock CAT A',
      text: `110V extension lead from HSS Hire on hire ${ls.daysOn} days, ${ls.overdueDays} days past its expected off-hire date.`,
      to: '/hire',
    },
    {
      id: 'ifsc-pl',
      icon: FileSpreadsheet,
      tone: 'warn' as const,
      title: 'IFSC office fit-out',
      text: `QS P&L last saved on ${dateAgo(ifsc.plUpdatedDaysAgo)}, ${ifsc.plUpdatedDaysAgo} days ago. The forecast may not include the ceilings delay.`,
      to: '/jobs/ifsc?tab=commercial',
    },
    {
      id: 'leeds',
      icon: Coins,
      tone: 'warn' as const,
      title: 'Newcastle office refurbishment',
      text: `Programme not updated in Procore for ${leeds.programmeUpdatedDaysAgo} days, and forecast margin at ${pct(margin(leeds))} after the reception joinery rework.`,
      to: '/jobs/leeds',
    },
  ]
}

function NeedsList() {
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {needsAttention().map((n) => (
          <li key={n.id}>
            <Link to={n.to} className="group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-[#f8f8fa]">
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', n.tone === 'bad' ? 'bg-bad-tint text-bad' : 'bg-warn-tint text-warn')}>
                <n.icon className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold">{n.title}</span>
                <span className="mt-0.5 block text-[14px] leading-relaxed text-foreground/85">{n.text}</span>
              </span>
              <ChevronRight className="mt-2.5 size-5 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

const COLS = 'xl:grid-cols-[minmax(200px,1.6fr)_120px_minmax(160px,1.2fr)_110px_110px_minmax(120px,1fr)_92px_16px]'

export function JobsList({ list }: { list: Job[] }) {
  return (
    <Card className="overflow-hidden">
      <div className={cn('hidden gap-4 border-b border-border px-5 py-3 text-[12px] font-semibold text-muted-foreground xl:grid', COLS)}>
        <span>Job</span>
        <span>Current stage</span>
        <span>Programme</span>
        <span className="text-right">Contract value</span>
        <span className="text-right">Cost to date</span>
        <span className="text-right">Forecast margin</span>
        <span>Status</span>
        <span />
      </div>
      <ul className="divide-y divide-border">
        {list.map((j) => (
          <li key={j.id}>
            <Link to={`/jobs/${j.id}`} className={cn('group grid items-center gap-x-4 gap-y-3 px-5 py-4 transition-colors hover:bg-[#f8f8fa] xl:grid', COLS)}>
              <div className="flex items-start justify-between gap-3 xl:block">
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold group-hover:text-primary">{j.name}</div>
                  <div className="text-[13px] text-muted-foreground">{j.location}</div>
                </div>
                <span className="xl:hidden">
                  <FlagBadge flag={flag(j)} />
                </span>
              </div>
              <div className="hidden xl:block">
                <StageTag>{j.stage}</StageTag>
              </div>
              <div className="hidden xl:block">
                <Variance days={j.daysVariance} className="text-[14px]" />
                <div className="mt-1">
                  <ProgrammeFresh j={j} />
                </div>
              </div>
              <div className="tnum hidden text-right text-[14px] xl:block">{money(j.contractValue, j.currency)}</div>
              <div className="tnum hidden text-right text-[14px] xl:block">{money(j.costToDate, j.currency)}</div>
              <div className="hidden text-right xl:block">
                <MarginCell j={j} className="text-[14px]" />
                <div className="mt-1">
                  <PlFresh j={j} />
                </div>
              </div>
              <div className="hidden xl:block">
                <FlagBadge flag={flag(j)} />
              </div>
              <ChevronRight className="hidden size-5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary xl:block" />

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-[13px] sm:grid-cols-4 xl:hidden">
                <div>
                  <div className="text-muted-foreground">Stage</div>
                  <div className="font-semibold">{j.stage}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Programme</div>
                  <Variance days={j.daysVariance} />
                </div>
                <div>
                  <div className="text-muted-foreground">Contract value</div>
                  <div className="tnum font-semibold">{money(j.contractValue, j.currency)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Cost to date</div>
                  <div className="tnum font-semibold">{money(j.costToDate, j.currency)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Forecast margin</div>
                  <MarginCell j={j} />
                </div>
                <div className="col-span-2 flex flex-col justify-end gap-1 sm:col-span-3">
                  <ProgrammeFresh j={j} />
                  <PlFresh j={j} />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function greeting() {
  const h = NOW.getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function Overview() {
  const { persona } = useDemo()
  const p = portfolio()
  const hire = hireOverdueTotal()
  const under = jobs.filter((j) => margin(j) < 8)
  const freshestPl = Math.min(...jobs.map((j) => j.plUpdatedDaysAgo))
  const today = NOW.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <>
      <PageHeader
        eyebrow={today}
        title={`${greeting()}, ${persona.name.split(' ')[0]}`}
        lede={`${p.behind.length} of ${jobs.length} jobs are behind programme, ${under.length} are under 8% margin, and ${hire.count} hire items are past their off-hire date.`}
      />

      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <StatCard
          icon={CalendarClock}
          tone="bad"
          label="Jobs behind programme"
          value={`${p.behind.length} of ${jobs.length}`}
          detail="IFSC 6 days, Manchester 3 days, Newcastle 1 day. IFSC picked up from the daily log, not the programme."
          fresh={<Fresh source="Procore" hoursAgo={0.2} />}
        />
        <StatCard
          icon={TrendingDown}
          tone="warn"
          label="Forecast margin, all live jobs"
          value={pct(p.margin)}
          detail={`On ${money(p.revenue, 'EUR', true)} including variations. ${under.length} jobs under 8%.`}
          fresh={<Fresh source="Procore and QS P&Ls" hoursAgo={freshestPl * 24} />}
          to="/commercial"
        />
        <StatCard
          icon={Truck}
          tone="warn"
          label="Hire past expected off-hire"
          value={money(hire.eur)}
          detail={`${hire.count} items, spent since each was due back.`}
          fresh={<Fresh source="Hire records" hoursAgo={3} />}
          to="/hire"
        />
      </div>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Totals in euro. UK jobs converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>

      <section className="mt-9">
        <SectionTitle>Needs attention</SectionTitle>
        <NeedsList />
      </section>

      <section className="mt-9">
        <SectionTitle aside={<span className="text-[13px] text-muted-foreground">Each job in its own currency</span>}>Live jobs</SectionTitle>
        <JobsList list={jobs} />
      </section>
    </>
  )
}
