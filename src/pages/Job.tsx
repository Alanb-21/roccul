import { AlertTriangle, ArrowLeft, CalendarClock, FileSpreadsheet, Layers, Percent, TrendingDown, Truck, Users } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FlagBadge, Fresh, Initials, Notice, SectionTitle, StatCard, Variance } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { dateAgo, money, pct } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobs } from '@/data/jobs'
import type { Job as JobT } from '@/data/types'
import { flag, margin, revenue } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { HireList } from './Hire'
import { MarginCell, PlFresh, ProgrammeFresh } from './Overview'

function Timeline({ j }: { j: JobT }) {
  const end = Math.max(j.programmeDays, ...j.stages.map((s) => s.actualEnd ?? 0)) + 4
  const x = (d: number) => `${(d / end) * 100}%`
  const w = (a: number, b: number) => `${(Math.max(b - a, 1) / end) * 100}%`
  const today = j.startedDaysAgo
  const weeks = Math.floor(end / 7)
  return (
    <div className="[--label:104px] sm:[--label:170px]">
      <div className="grid grid-cols-[var(--label)_1fr] items-end gap-3 pb-3 text-[12px] text-muted-foreground">
        <span />
        <div className="relative h-4">
          {Array.from({ length: weeks + 1 }, (_, i) => i)
            .filter((i) => i % (weeks > 16 ? 4 : 2) === 0 && i * 7 < end - 10)
            .map((i) => (
              <span key={i} className="tnum absolute hidden -translate-x-1/2 whitespace-nowrap sm:inline" style={{ left: x(i * 7) }}>
                Wk {i + 1}
              </span>
            ))}
        </div>
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-[calc(var(--label)+12px)] right-0 z-10">
          <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-primary" style={{ left: x(today) }} />
          <span className="absolute -top-7 -translate-x-1/2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white" style={{ left: x(today) }}>
            Today
          </span>
        </div>
        {j.stages.map((s) => {
          const late = s.actualEnd !== undefined && s.actualEnd > s.plannedEnd
          const current = !s.complete && s.actualStart !== undefined
          return (
            <div key={s.name} className="grid grid-cols-[var(--label)_1fr] items-center gap-3 py-2.5">
              <div className="min-w-0">
                <div className={cn('truncate text-[13.5px] font-semibold', !s.complete && !current && 'text-muted-foreground')}>{s.name}</div>
                <div className={cn('text-[12px]', late ? 'font-semibold text-bad' : 'text-muted-foreground')}>
                  {s.complete ? (late ? `Finished ${s.actualEnd! - s.plannedEnd} days late` : 'Complete') : current ? (late ? `${s.actualEnd! - s.plannedEnd} days late` : 'In progress') : 'Not started'}
                </div>
              </div>
              <div className="relative h-[22px] rounded-full bg-[#f4f5f7]">
                <div className="absolute top-0 h-[22px] rounded-full bg-[#dfe2e6]" style={{ left: x(s.plannedStart), width: w(s.plannedStart, s.plannedEnd) }} />
                {s.actualStart !== undefined && s.actualEnd !== undefined && (
                  <>
                    <div
                      className={cn('absolute top-[5px] h-3 rounded-full', s.complete ? 'bg-foreground' : 'bg-primary')}
                      style={{ left: x(s.actualStart), width: w(s.actualStart, current ? Math.min(today, s.actualEnd) : Math.min(s.actualEnd, s.plannedEnd)) }}
                    />
                    {late && (
                      <div
                        className={cn('absolute top-[5px] h-3 rounded-full', s.complete ? 'bg-bad' : 'bg-bad/30 ring-1 ring-inset ring-bad')}
                        style={{ left: x(Math.max(s.plannedEnd, s.actualStart)), width: w(Math.max(s.plannedEnd, s.actualStart), s.actualEnd) }}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-[#dfe2e6]" /> Planned
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-foreground" /> Complete
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-primary" /> In progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-bad" /> Late against plan
        </span>
      </div>
    </div>
  )
}

function ProgrammeTab({ j }: { j: JobT }) {
  const flagged = j.logs.filter((l) => l.flagged)
  const flaggedDates = [...flagged].reverse().map((l) => (l.daysAgo === 0 ? 'today' : dateAgo(l.daysAgo)))
  return (
    <div className="space-y-4">
      {j.programmeUpdatedDaysAgo > 14 && (
        <Notice tone="bad" icon={CalendarClock} title={`Programme last updated in Procore ${j.programmeUpdatedDaysAgo} days ago`}>
          {flagged.length > 0 ? `It still shows ${j.stage.toLowerCase()} on time. ${flagged.length} daily log notes since then say otherwise.` : 'The planned bars below may not show the real position until it is updated.'}
        </Notice>
      )}
      {flagged.length > 0 && (
        <Notice tone="warn" icon={AlertTriangle} title={`Daily logs show ${j.stage.toLowerCase()} running ${Math.abs(j.daysVariance)} days behind`}>
          Picked up from the Procore daily logs on {flaggedDates.slice(0, -1).join(', ')} and {flaggedDates[flaggedDates.length - 1]}, before the programme changed.
        </Notice>
      )}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
          <h3 className="text-[16px] font-semibold">Planned against actual</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Fresh source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />
            <Fresh source="Microsoft Project" hoursAgo={1} />
          </div>
        </div>
        <div className="px-5 pb-5 pt-10">
          <Timeline j={j} />
        </div>
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
          <h3 className="text-[16px] font-semibold">Procore daily log</h3>
          <Fresh source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
        </div>
        <ul className="space-y-4 px-5 py-5">
          {j.logs.map((l) => (
            <li key={l.id} className="flex gap-3">
              <Initials name={l.author} className="mt-5" />
              <div className="min-w-0 max-w-[640px] flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-x-2 text-[12px] text-muted-foreground">
                  <span className="font-semibold text-foreground">{l.author}</span>
                  <span>Site manager</span>
                  <span className="tnum">
                    {l.daysAgo === 0 ? 'Today' : dateAgo(l.daysAgo)}, {l.time}
                  </span>
                </div>
                <div className={cn('rounded-2xl rounded-tl-md px-4 py-3 text-[14.5px] leading-relaxed', l.flagged ? 'bg-warn-tint' : 'bg-muted')}>
                  {l.text}
                  {l.flagged && (
                    <div className="mt-2">
                      <Badge variant="warn" className="bg-warn text-white">
                        Flagged before the programme changed
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function CommercialTab({ j }: { j: JobT }) {
  const m = margin(j)
  const stale = j.plUpdatedDaysAgo > 28
  const max = Math.max(...j.trades.map((t) => Math.max(t.budget, t.forecast)))
  const totals = j.trades.reduce((a, t) => ({ budget: a.budget + t.budget, forecast: a.forecast + t.forecast }), { budget: 0, forecast: 0 })
  const figures: [string, number, string?][] = [
    ['Contract value', j.contractValue],
    ['Approved variations', j.approvedVariations],
    ['Cost to date', j.costToDate],
    ['Committed cost', j.committedCost, 'Cost to date plus orders placed'],
    ['Forecast final cost', j.forecastFinalCost],
  ]
  return (
    <div className="space-y-4">
      <Notice tone={stale ? 'bad' : 'info'} icon={FileSpreadsheet} title={`P&L last updated by the QS on ${dateAgo(j.plUpdatedDaysAgo, true)}`}>
        {stale ? `${j.qs} last saved this P&L ${j.plUpdatedDaysAgo} days ago, so the forecast may not include recent delays. ${j.qs} has been sent a reminder.` : `Read from ${j.qs}'s P&L on SharePoint when it was saved, ${j.plUpdatedDaysAgo} days ago.`}
      </Notice>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-medium text-muted-foreground">Forecast margin</div>
              <div className={cn('tnum mt-1 text-[40px] font-bold leading-none tracking-tight', m < 8 && 'text-bad')}>{pct(m)}</div>
              <div className="mt-2 text-[13.5px]">
                {money(revenue(j) - j.forecastFinalCost, j.currency)}. Was {pct(j.previousMargin)} at the previous P&L.
              </div>
            </div>
            <span className={cn('grid size-10 place-items-center rounded-xl', m < 8 ? 'bg-bad-tint text-bad' : 'bg-primary-tint text-primary')}>
              {m < 8 ? <TrendingDown className="size-5" /> : <Percent className="size-5" />}
            </span>
          </div>
          <ul className="mt-5 divide-y divide-border">
            {figures.map(([label, v, note]) => (
              <li key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                <span>
                  <span className="text-[14px]">{label}</span>
                  {note && <span className="block text-[12px] text-muted-foreground">{note}</span>}
                </span>
                <span className="tnum text-[15px] font-semibold">{money(v, j.currency)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3">
            <PlFresh j={j} />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[16px] font-semibold">Cost against budget by trade</h3>
            <PlFresh j={j} />
          </div>
          <ul className="mt-4 space-y-3.5">
            {j.trades.map((t) => {
              const d = t.forecast - t.budget
              const over = d > t.budget * 0.03
              return (
                <li key={t.trade}>
                  <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                    <span className="font-medium">{t.trade}</span>
                    <span className="tnum">
                      <span className="text-muted-foreground">{money(t.forecast, j.currency)}</span>
                      <span className={cn('ml-2 inline-block min-w-[78px] text-right font-semibold', over ? 'text-bad' : d < 0 ? 'text-ok' : 'text-foreground')}>
                        {d > 0 ? '+' : ''}
                        {money(d, j.currency)}
                      </span>
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-2 rounded-full bg-[#eef0f2]">
                    <div className={cn('absolute inset-y-0 left-0 rounded-full', over ? 'bg-bad/25' : 'bg-primary/20')} style={{ width: `${(t.forecast / max) * 100}%` }} />
                    <div className={cn('absolute inset-y-0 left-0 rounded-full', over ? 'bg-bad' : 'bg-primary')} style={{ width: `${(t.toDate / max) * 100}%` }} />
                    <div className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground" style={{ left: `${(t.budget / max) * 100}%` }} title={`Budget ${money(t.budget, j.currency)}`} />
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-[13.5px]">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-primary" /> Cost to date
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-primary/20" /> Forecast final
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-0.5 rounded-full bg-foreground" /> Budget
              </span>
            </div>
            <span className="tnum font-semibold">
              Total {money(totals.forecast, j.currency)} against {money(totals.budget, j.currency)} budget
            </span>
          </div>
        </Card>
      </div>
    </div>
  )
}

function SubbiesTab({ j }: { j: JobT }) {
  const total = j.subcontractors.reduce((s, x) => s + x.onSite, 0)
  const max = Math.max(...j.subcontractors.map((s) => s.onSite))
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[16px] font-semibold">
          <span className="tnum">{total}</span> people on site today from {j.subcontractors.length} subcontractors
        </h3>
        <Fresh source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
      </div>
      <ul className="mt-4 space-y-3">
        {[...j.subcontractors]
          .sort((a, b) => b.onSite - a.onSite)
          .map((s) => (
            <li key={s.company} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5">
              <div className="min-w-0">
                <span className="text-[14px] font-semibold">{s.company}</span>
                <span className="ml-2 text-[13px] text-muted-foreground">{s.trade}</span>
              </div>
              <span className="tnum text-[15px] font-bold">{s.onSite}</span>
              <div className="col-span-2 h-1.5 rounded-full bg-[#eef0f2]">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(s.onSite / max) * 100}%` }} />
              </div>
            </li>
          ))}
      </ul>
    </Card>
  )
}

export function Job() {
  const { id = 'ifsc' } = useParams()
  const [params, setParams] = useSearchParams()
  const { persona } = useDemo()
  const j = jobs.find((x) => x.id === id)
  if (!j)
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">That job is not in this list.</p>
        <Link to="/" className="mt-3 inline-block font-semibold text-primary">
          Back to all live jobs
        </Link>
      </div>
    )
  const isSite = persona.role === 'site'
  const tabs = isSite ? ['programme', 'subcontractors'] : ['programme', 'commercial', 'hire', 'subcontractors']
  const tab = tabs.includes(params.get('tab') ?? '') ? params.get('tab')! : 'programme'
  const items = hireItems.filter((h) => h.jobId === j.id)
  const headcount = j.subcontractors.reduce((s, x) => s + x.onSite, 0)
  const week = Math.floor(j.startedDaysAgo / 7) + 1
  const weeks = Math.ceil(j.programmeDays / 7)
  return (
    <>
      {!isSite && (
        <Link to={persona.role === 'qs' ? '/commercial' : '/'} className="mb-4 inline-flex items-center gap-1.5 rounded-full py-1 text-[13.5px] font-semibold text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="size-4" /> {persona.role === 'qs' ? 'Commercial' : 'All live jobs'}
        </Link>
      )}
      <Card className="mb-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {isSite && <div className="mb-1 text-[13px] font-medium text-muted-foreground">Your job</div>}
            <h1 className="text-[24px] font-bold leading-tight tracking-tight sm:text-[30px]">{j.name}</h1>
            <p className="mt-1 text-[14px] text-muted-foreground">{j.location}</p>
          </div>
          <FlagBadge flag={flag(j)} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="flex items-center gap-2 text-[13.5px]">
            <Initials name={j.siteManager} />
            <span>
              <span className="block font-semibold leading-tight">{j.siteManager}</span>
              <span className="block text-[12px] leading-tight text-muted-foreground">Site manager</span>
            </span>
          </span>
          <span className="flex items-center gap-2 text-[13.5px]">
            <Initials name={j.qs} />
            <span>
              <span className="block font-semibold leading-tight">{j.qs}</span>
              <span className="block text-[12px] leading-tight text-muted-foreground">QS</span>
            </span>
          </span>
          <div className="min-w-[200px] flex-1">
            <div className="mb-1.5 flex justify-between text-[12.5px]">
              <span className="font-semibold">
                Week {week} of {weeks}
              </span>
              <span className="text-muted-foreground">{Math.round((j.startedDaysAgo / j.programmeDays) * 100)}% of programme time</span>
            </div>
            <div className="h-2 rounded-full bg-[#eef0f2]">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(j.startedDaysAgo / j.programmeDays) * 100}%` }} />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Layers} label="Current stage" value={<span className="text-[22px] sm:text-[24px]">{j.stage}</span>} fresh={<Fresh source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />} />
        <StatCard
          icon={CalendarClock}
          tone={j.daysVariance < 0 ? 'bad' : 'ok'}
          label="Programme"
          value={<Variance days={j.daysVariance} className="text-[22px] sm:text-[24px]" />}
          detail={j.varianceSource === 'daily log' ? 'Procore programme still shows on time' : undefined}
          fresh={<ProgrammeFresh j={j} />}
        />
        {isSite ? (
          <StatCard icon={Truck} tone="warn" label="Hire past off-hire" value={items.filter((h) => h.startedDaysAgo > h.plannedDays).length} detail={`${items.length} items on hire`} fresh={<Fresh source="Hire records" hoursAgo={3} />} />
        ) : (
          <StatCard icon={margin(j) < 8 ? TrendingDown : Percent} tone={margin(j) < 8 ? 'bad' : undefined} label="Forecast margin" value={<MarginCell j={j} className="text-[24px] font-bold" />} fresh={<PlFresh j={j} />} />
        )}
        <StatCard icon={Users} label="On site today" value={headcount} detail={`${j.subcontractors.length} subcontractors`} fresh={<Fresh source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />} />
      </div>

      <Tabs value={tab} onValueChange={(t) => setParams(t === 'programme' ? {} : { tab: t }, { replace: true })} className="mt-7">
        <TabsList>
          <TabsTrigger value="programme">Programme</TabsTrigger>
          {!isSite && <TabsTrigger value="commercial">Commercial</TabsTrigger>}
          {!isSite && <TabsTrigger value="hire">Hire ({items.length})</TabsTrigger>}
          <TabsTrigger value="subcontractors">On site</TabsTrigger>
        </TabsList>
        <TabsContent value="programme">
          <ProgrammeTab j={j} />
        </TabsContent>
        {!isSite && (
          <TabsContent value="commercial">
            <CommercialTab j={j} />
          </TabsContent>
        )}
        {!isSite && (
          <TabsContent value="hire">
            <HireList items={items} showJob={false} />
          </TabsContent>
        )}
        <TabsContent value="subcontractors">
          <SubbiesTab j={j} />
        </TabsContent>
      </Tabs>

      {isSite && (
        <section className="mt-9">
          <SectionTitle aside={<Fresh source="Hire records" hoursAgo={3} />}>Your hire list</SectionTitle>
          <HireList items={items} showJob={false} />
        </section>
      )}
    </>
  )
}
