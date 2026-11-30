import { ChevronRight, FileSpreadsheet, Percent, Wallet } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SubPaymentsList, ValuationsList, VariationsList } from './Finance'
import { Fresh, PageHeader, SectionTitle, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { dateAgo, GBP_TO_EUR, money, pct } from '@/data/demo'
import { jobs } from '@/data/jobs'
import { margin, portfolio, revenue } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { greeting, MarginCell } from './Overview'

const COLS = 'xl:grid-cols-[minmax(200px,1.5fr)_repeat(5,minmax(100px,1fr))_minmax(110px,1fr)_16px]'

export function Commercial() {
  const { persona } = useDemo()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'jobs'
  const mine = persona.role === 'qs' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs
  const p = portfolio(mine)
  const stale = mine.filter((j) => j.plUpdatedDaysAgo > 28)
  const under = mine.filter((j) => margin(j) < 8)
  const hasUK = mine.some((j) => j.currency === 'GBP')
  return (
    <>
      <PageHeader
        eyebrow={persona.role === 'qs' ? persona.title : 'All live jobs'}
        title={persona.role === 'qs' ? `${greeting()}, ${persona.name}` : 'Commercial'}
        lede="Latest costings and margins from each QS P&L on SharePoint, read as soon as the workbook is saved."
      />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <StatCard icon={Percent} label="Forecast margin" value={pct(p.margin)} detail={`On ${money(p.revenue, 'EUR', true)} including approved variations`} fresh={<Fresh source="QS P&L" hoursAgo={Math.min(...mine.map((j) => j.plUpdatedDaysAgo)) * 24} />} />
        <StatCard icon={Wallet} tone={under.length ? 'warn' : 'ok'} label="Jobs under 8% margin" value={under.length} detail={under.map((j) => j.name).join(', ') || 'All jobs at 8% or above'} />
        <StatCard
          icon={FileSpreadsheet}
          tone={stale.length ? 'bad' : 'ok'}
          label="P&Ls older than 28 days"
          value={stale.length}
          detail={stale.map((j) => `${j.name}, saved ${dateAgo(j.plUpdatedDaysAgo)}`).join('. ') || 'All saved in the last 28 days'}
        />
      </div>
      {hasUK && <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Totals in euro. UK jobs converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>}

      <Tabs value={tab} onValueChange={(t) => setParams(t === 'jobs' ? {} : { tab: t }, { replace: true })} className="mt-7">
        <TabsList>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="valuations">Valuations</TabsTrigger>
          <TabsTrigger value="variations">Variations</TabsTrigger>
          <TabsTrigger value="payments">Subcontractor payments</TabsTrigger>
        </TabsList>
        <TabsContent value="jobs">
        <SectionTitle aside={<span className="text-[13px] text-muted-foreground">Open a job for cost by trade</span>}>{persona.role === 'qs' ? 'Your jobs' : 'Live jobs'}</SectionTitle>
        <Card className="overflow-hidden">
          <div className={cn('hidden gap-4 border-b border-border px-5 py-3 text-[12px] font-semibold text-muted-foreground xl:grid', COLS)}>
            <span>Job</span>
            <span className="text-right">Contract value</span>
            <span className="text-right">Variations</span>
            <span className="text-right">Cost to date</span>
            <span className="text-right">Committed</span>
            <span className="text-right">Forecast final</span>
            <span className="text-right">Forecast margin</span>
            <span />
          </div>
          <ul className="divide-y divide-border">
            {mine.map((j) => {
              const old = j.plUpdatedDaysAgo > 28
              const cells: [string, number][] = [
                ['Contract value', j.contractValue],
                ['Variations', j.approvedVariations],
                ['Cost to date', j.costToDate],
                ['Committed', j.committedCost],
                ['Forecast final', j.forecastFinalCost],
              ]
              return (
                <li key={j.id}>
                  <Link to={`/jobs/${j.id}?tab=commercial`} className={cn('group grid items-center gap-x-4 gap-y-3 px-5 py-4 transition-colors hover:bg-[#f8f8fa]', COLS)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold group-hover:text-primary">{j.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          {old ? <Badge variant="bad">P&L {j.plUpdatedDaysAgo} days old</Badge> : <Fresh source="QS P&L" hoursAgo={j.plUpdatedDaysAgo * 24} />}
                        </div>
                      </div>
                      <MarginCell j={j} className="text-[16px] xl:hidden" />
                    </div>
                    {cells.map(([label, v]) => (
                      <div key={label} className="hidden text-right xl:block">
                        <span className="tnum text-[14px]">{money(v, j.currency)}</span>
                      </div>
                    ))}
                    <div className="hidden text-right xl:block">
                      <MarginCell j={j} className="text-[14px]" />
                      <div className="tnum text-[12px] text-muted-foreground">{money(revenue(j) - j.forecastFinalCost, j.currency)}</div>
                    </div>
                    <ChevronRight className="hidden size-5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary xl:block" />
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-[13px] sm:grid-cols-3 xl:hidden">
                      {cells.map(([label, v]) => (
                        <div key={label}>
                          <div className="text-muted-foreground">{label}</div>
                          <div className="tnum font-semibold">{money(v, j.currency)}</div>
                        </div>
                      ))}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Card>
      </TabsContent>
        <TabsContent value="valuations">
          <ValuationsList />
        </TabsContent>
        <TabsContent value="variations">
          <VariationsList />
        </TabsContent>
        <TabsContent value="payments">
          <SubPaymentsList />
        </TabsContent>
      </Tabs>
    </>
  )
}
