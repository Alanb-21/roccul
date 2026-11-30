import { ArrowLeft } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FlagBadge, Muted, Notice, SectionTitle, SourceTag, StageTag, StatTile, Variance } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { dateAgo, money, pct } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById } from '@/data/jobs'
import type { Job as JobT } from '@/data/types'
import { flag, flagReason, margin, revenue } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { HireTable } from './Hire'
import { MarginCell, ProgrammeSource } from './Overview'

function Timeline({ j }: { j: JobT }) {
  const end = Math.max(j.programmeDays, ...j.stages.map((s) => s.actualEnd ?? 0)) + 4
  const x = (d: number) => `${(d / end) * 100}%`
  const w = (a: number, b: number) => `${(Math.max(b - a, 1) / end) * 100}%`
  const today = j.startedDaysAgo
  const weeks = Math.floor(end / 7)
  return (
    <div className="[--label:92px] sm:[--label:150px]">
      <div>
        <div className="grid grid-cols-[var(--label)_1fr] items-end gap-3 pb-2 text-[11.5px] text-muted-foreground">
          <span>Stage</span>
          <div className="relative h-4">
            {Array.from({ length: weeks + 1 }, (_, i) => i)
              .filter((i) => i % (weeks > 16 ? 4 : 2) === 0 && i * 7 < end - 10)
              .map((i) => (
                <span key={i} className={cn('tnum absolute -translate-x-1/2 whitespace-nowrap', 'hidden sm:inline')} style={{ left: x(i * 7) }}>
                  Wk {i + 1}
                </span>
              ))}
          </div>
        </div>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-[calc(var(--label)+12px)] right-0">
            <div className="absolute inset-y-0 w-px bg-primary" style={{ left: x(today) }} />
            <span className="absolute -top-5 -translate-x-1/2 bg-primary px-1.5 text-[11px] font-semibold text-white" style={{ left: x(today) }}>
              Today
            </span>
          </div>
          {j.stages.map((s) => {
            const late = s.actualEnd !== undefined && s.actualEnd > s.plannedEnd
            const current = !s.complete && s.actualStart !== undefined
            return (
              <div key={s.name} className="grid grid-cols-[var(--label)_1fr] items-center gap-3 border-t border-border py-2">
                <div className="text-[12.5px] sm:text-[13px]">
                  <div className={cn('font-medium leading-tight', current && 'font-semibold')}>{s.name}</div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {s.complete ? (late ? `Finished ${s.actualEnd! - s.plannedEnd} days late` : 'Complete') : current ? (late ? `Running ${s.actualEnd! - s.plannedEnd} days late` : 'In progress') : 'Not started'}
                  </div>
                </div>
                <div className="relative h-7">
                  <div className="absolute top-0 h-3 border border-subtle bg-muted" style={{ left: x(s.plannedStart), width: w(s.plannedStart, s.plannedEnd) }} title={`Planned: week ${Math.floor(s.plannedStart / 7) + 1} to week ${Math.floor(s.plannedEnd / 7) + 1}`} />
                  {s.actualStart !== undefined && s.actualEnd !== undefined && (
                    <>
                      <div
                        className={cn('absolute top-4 h-3', s.complete ? 'bg-foreground' : 'bg-primary')}
                        style={{ left: x(s.actualStart), width: w(s.actualStart, current ? Math.min(today, s.actualEnd) : Math.min(s.actualEnd, s.plannedEnd)) }}
                      />
                      {current && s.actualEnd > today && (
                        <div className="absolute top-4 h-3 border border-dashed border-primary bg-primary-tint" style={{ left: x(today), width: w(today, Math.min(s.actualEnd, s.plannedEnd)) }} />
                      )}
                      {late && (
                        <div
                          className={cn('absolute top-4 h-3', s.complete ? 'bg-bad' : 'border border-dashed border-bad bg-bad-tint')}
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
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 border border-subtle bg-muted" /> Planned
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 bg-foreground" /> Actual, complete
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 bg-primary" /> Actual, in progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 bg-bad" /> Late against plan
          </span>
        </div>
      </div>
    </div>
  )
}

function ProgrammeTab({ j }: { j: JobT }) {
  const flagged = j.logs.filter((l) => l.flagged)
  return (
    <div className="space-y-4">
      {j.programmeUpdatedDaysAgo > 14 && (
        <Notice tone="bad" title={`Programme last updated in Procore ${j.programmeUpdatedDaysAgo} days ago`}>
          {flagged.length > 0
            ? `It still shows ${j.stage.toLowerCase()} on time. ${flagged.length} daily log notes since then say otherwise.`
            : 'Ask the site manager to update the Procore programme. The bars below may not show the real position.'}
        </Notice>
      )}
      {flagged.length > 0 && (
        <Notice tone="warn" title={`Daily logs show ${j.stage.toLowerCase()} running ${Math.abs(j.daysVariance)} days behind`}>
          Picked up from the wording of the Procore daily logs on {dateAgo(flagged[flagged.length - 1].daysAgo)}, {dateAgo(flagged[1]?.daysAgo ?? flagged[0].daysAgo)} and {flagged[0].daysAgo === 0 ? 'today' : dateAgo(flagged[0].daysAgo)}, before the programme changed.
        </Notice>
      )}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <h3 className="text-[15px] font-semibold">Planned against actual</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <SourceTag source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />
            <SourceTag source="Microsoft Project" hoursAgo={1} />
          </div>
        </div>
        <CardContent className="pt-7">
          <Timeline j={j} />
        </CardContent>
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <h3 className="text-[15px] font-semibold">Procore daily log</h3>
          <SourceTag source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
        </div>
        <ul className="divide-y divide-border">
          {j.logs.map((l) => (
            <li key={l.id} className={cn('px-5 py-3.5', l.flagged && 'border-l-4 border-l-warn bg-warn-tint/60')}>
              <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted-foreground">
                <span className="tnum font-medium text-foreground">{l.daysAgo === 0 ? 'Today' : dateAgo(l.daysAgo)}, {l.time}</span>
                <span>{l.author}, Site manager</span>
                {l.flagged && <Badge variant="warn">Flagged before the programme changed</Badge>}
              </div>
              <p className="mt-1 text-[14px] leading-relaxed">{l.text}</p>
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
  const totals = j.trades.reduce((a, t) => ({ budget: a.budget + t.budget, forecast: a.forecast + t.forecast, toDate: a.toDate + t.toDate }), { budget: 0, forecast: 0, toDate: 0 })
  const sym = j.currency === 'GBP' ? '£' : '€'
  const tag = <SourceTag source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} stale={stale} />
  return (
    <div className="space-y-4">
      <Notice tone={stale ? 'bad' : 'info'} title={`P&L last updated by the QS on ${dateAgo(j.plUpdatedDaysAgo, true)}`}>
        {stale
          ? `${j.qs} last saved this P&L ${j.plUpdatedDaysAgo} days ago. The forecast may not include recent delays. An alert has gone to the QS.`
          : `Read from ${j.qs}'s P&L workbook on SharePoint when it was last saved, ${j.plUpdatedDaysAgo} days ago.`}
      </Notice>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile label="Contract value" value={money(j.contractValue, j.currency)} source={tag} />
        <StatTile label="Approved variations" value={money(j.approvedVariations, j.currency)} source={tag} />
        <StatTile label="Cost to date" value={money(j.costToDate, j.currency)} source={tag} />
        <StatTile label="Committed cost" value={money(j.committedCost, j.currency)} detail="Cost to date plus orders placed" source={tag} />
        <StatTile label="Forecast final cost" value={money(j.forecastFinalCost, j.currency)} source={tag} />
        <StatTile
          label="Forecast margin"
          value={pct(m)}
          tone={m < 8 ? 'bad' : undefined}
          detail={`${money(revenue(j) - j.forecastFinalCost, j.currency)}. Was ${pct(j.previousMargin)} at the previous P&L`}
          source={tag}
        />
      </div>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <h3 className="text-[15px] font-semibold">Cost against budget by trade</h3>
          {tag}
        </div>
        <CardContent>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={j.trades} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} barGap={1}>
                <CartesianGrid horizontal={false} stroke="#dfe1e3" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7177' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${sym}${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="trade" tick={{ fontSize: 12, fill: '#343639' }} tickLine={false} axisLine={false} width={150} />
                <Tooltip cursor={{ fill: '#F0F0F1' }} formatter={(v) => money(Number(v), j.currency)} contentStyle={{ borderRadius: 2, borderColor: '#dfe1e3', fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} iconType="square" />
                <Bar dataKey="budget" name="Budget" fill="#9DA6AB" barSize={8} />
                <Bar dataKey="forecast" name="Forecast final" fill="#0000FE" barSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Trade</TableHead>
              <TableHead className="text-right">Budget</TableHead>
              <TableHead className="text-right">Cost to date</TableHead>
              <TableHead className="text-right">Forecast final</TableHead>
              <TableHead className="text-right">Over or under</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {j.trades.map((t) => {
              const d = t.forecast - t.budget
              return (
                <TableRow key={t.trade}>
                  <TableCell className="font-medium">{t.trade}</TableCell>
                  <TableCell className="tnum text-right">{money(t.budget, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(t.toDate, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(t.forecast, j.currency)}</TableCell>
                  <TableCell className={cn('tnum text-right font-semibold', d > t.budget * 0.03 ? 'text-bad' : d < 0 ? 'text-ok' : 'text-foreground')}>
                    {d > 0 ? '+' : ''}
                    {money(d, j.currency)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="tnum text-right">{money(totals.budget, j.currency)}</TableCell>
              <TableCell className="tnum text-right">{money(totals.toDate, j.currency)}</TableCell>
              <TableCell className="tnum text-right">{money(totals.forecast, j.currency)}</TableCell>
              <TableCell className="tnum text-right">
                {totals.forecast - totals.budget > 0 ? '+' : ''}
                {money(totals.forecast - totals.budget, j.currency)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Card>
    </div>
  )
}

function SubbiesTab({ j }: { j: JobT }) {
  const total = j.subcontractors.reduce((s, x) => s + x.onSite, 0)
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
        <h3 className="text-[15px] font-semibold">
          Subcontractors on site today: <span className="tnum">{total}</span> people
        </h3>
        <SourceTag source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Trade</TableHead>
            <TableHead className="text-right">On site</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {j.subcontractors.map((s) => (
            <TableRow key={s.company}>
              <TableCell className="font-medium">{s.company}</TableCell>
              <TableCell className="text-muted-foreground">{s.trade}</TableCell>
              <TableCell className="tnum text-right font-semibold">{s.onSite}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

export function Job() {
  const { id = 'ifsc' } = useParams()
  const [params, setParams] = useSearchParams()
  const { persona } = useDemo()
  const j = jobById(id)
  if (!j)
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">That job is not in this demo.</p>
        <Link to="/" className="mt-3 inline-block text-primary">
          Back to all live jobs
        </Link>
      </div>
    )
  const tab = params.get('tab') ?? 'programme'
  const items = hireItems.filter((h) => h.jobId === j.id)
  const headcount = j.subcontractors.reduce((s, x) => s + x.onSite, 0)
  const isSite = persona.role === 'site'
  return (
    <>
      {!isSite && (
        <Link to={persona.role === 'qs' ? '/commercial' : '/'} className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> {persona.role === 'qs' ? 'Commercial view' : 'All live jobs'}
        </Link>
      )}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {isSite && <div className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Your job</div>}
          <h1 className="text-[24px] font-semibold leading-tight sm:text-[28px]">{j.name}</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {j.location}. Site manager {j.siteManager}. QS {j.qs}. Week {Math.floor(j.startedDaysAgo / 7) + 1} of {Math.ceil(j.programmeDays / 7)}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FlagBadge flag={flag(j)} />
          <Muted>{flagReason(j)}</Muted>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Current stage" value={<StageTag>{j.stage}</StageTag>} source={<SourceTag source="Procore" hoursAgo={j.programmeUpdatedDaysAgo * 24} stale={j.programmeUpdatedDaysAgo > 14} />} />
        <StatTile
          label="Programme"
          value={<Variance days={j.daysVariance} className="text-[22px]" />}
          detail={j.varianceSource === 'daily log' ? `Procore programme shows ${j.programmeVariance === 0 ? 'on time' : j.programmeVariance}` : undefined}
          source={<ProgrammeSource j={j} />}
        />
        <StatTile label="Forecast margin" value={<MarginCell j={j} />} source={<SourceTag source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} stale={j.plUpdatedDaysAgo > 28} />} />
        <StatTile label="Subcontractors on site today" value={headcount} detail={`${j.subcontractors.length} companies`} source={<SourceTag source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />} />
      </div>

      <Tabs value={tab} onValueChange={(t) => setParams(t === 'programme' ? {} : { tab: t }, { replace: true })} className="mt-6">
        <TabsList>
          <TabsTrigger value="programme">Programme</TabsTrigger>
          {!isSite && <TabsTrigger value="commercial">Commercial</TabsTrigger>}
          {!isSite && <TabsTrigger value="hire">Hire ({items.length})</TabsTrigger>}
          <TabsTrigger value="subcontractors">Subcontractors</TabsTrigger>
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
            <SectionTitle aside={<SourceTag source="Hire records" hoursAgo={3} />}>Equipment on hire</SectionTitle>
            <HireTable items={items} showJob={false} />
          </TabsContent>
        )}
        <TabsContent value="subcontractors">
          <SubbiesTab j={j} />
        </TabsContent>
      </Tabs>

      {isSite && (
        <section className="mt-8">
          <SectionTitle aside={<SourceTag source="Hire records" hoursAgo={3} />}>Your hire list</SectionTitle>
          <HireTable items={items} showJob={false} />
        </section>
      )}
    </>
  )
}
