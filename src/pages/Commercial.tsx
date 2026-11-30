import { Link, useNavigate } from 'react-router-dom'
import { Muted, PageHeader, SectionTitle, SourceTag, StatTile } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { dateAgo, GBP_TO_EUR, money, pct } from '@/data/demo'
import { jobs } from '@/data/jobs'
import { margin, portfolio, revenue } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { MarginCell } from './Overview'

export function Commercial() {
  const { persona } = useDemo()
  const navigate = useNavigate()
  const mine = persona.role === 'qs' ? jobs.filter((j) => persona.jobs?.includes(j.id)) : jobs
  const p = portfolio(mine)
  const stale = mine.filter((j) => j.plUpdatedDaysAgo > 28)
  const under = mine.filter((j) => margin(j) < 8)
  const hasUK = mine.some((j) => j.currency === 'GBP')
  return (
    <>
      <PageHeader
        eyebrow={persona.role === 'qs' ? `${persona.name}, ${persona.title}` : 'All live jobs'}
        title="Commercial view"
        lede="Latest costings and margins from each QS P&L on SharePoint, read when the workbook is saved. The date beside each job shows how current it is."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatTile label="Forecast margin" value={pct(p.margin)} detail={`On ${money(p.revenue, 'EUR', true)} including approved variations`} source={<SourceTag source="QS P&L" hoursAgo={Math.min(...mine.map((j) => j.plUpdatedDaysAgo)) * 24} />} />
        <StatTile label="Jobs under 8% margin" value={under.length} tone={under.length ? 'warn' : 'ok'} detail={under.map((j) => j.name).join(', ') || 'None'} />
        <StatTile label="P&Ls older than 28 days" value={stale.length} tone={stale.length ? 'bad' : 'ok'} detail={stale.map((j) => `${j.name}, saved ${dateAgo(j.plUpdatedDaysAgo)}`).join('. ') || 'All up to date'} />
      </div>
      {hasUK && <p className="mt-2 text-[12px] text-muted-foreground">Totals in euro. UK jobs converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>}

      <section className="mt-8">
        <SectionTitle aside={<Muted>Click a job for cost against budget by trade</Muted>}>{persona.role === 'qs' ? 'Your jobs' : 'Live jobs'}</SectionTitle>
        <Card className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead className="text-right">Contract value</TableHead>
                <TableHead className="text-right">Approved variations</TableHead>
                <TableHead className="text-right">Cost to date</TableHead>
                <TableHead className="text-right">Committed cost</TableHead>
                <TableHead className="text-right">Forecast final cost</TableHead>
                <TableHead className="text-right">Forecast margin</TableHead>
                <TableHead>P&L last saved</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mine.map((j) => (
                <TableRow key={j.id} className="cursor-pointer hover:bg-muted" onClick={() => navigate(`/jobs/${j.id}?tab=commercial`)}>
                  <TableCell>
                    <div className="font-semibold">{j.name}</div>
                    <div className="text-[12.5px] text-muted-foreground">{j.location}</div>
                  </TableCell>
                  <TableCell className="tnum text-right">{money(j.contractValue, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(j.approvedVariations, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(j.costToDate, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(j.committedCost, j.currency)}</TableCell>
                  <TableCell className="tnum text-right">{money(j.forecastFinalCost, j.currency)}</TableCell>
                  <TableCell className="text-right">
                    <MarginCell j={j} />
                    <div className="tnum text-[12px] text-muted-foreground">{money(revenue(j) - j.forecastFinalCost, j.currency)}</div>
                  </TableCell>
                  <TableCell>
                    <div className={cn('tnum text-[13px]', j.plUpdatedDaysAgo > 28 && 'font-semibold text-bad')}>{dateAgo(j.plUpdatedDaysAgo)}</div>
                    {j.plUpdatedDaysAgo > 28 ? <Badge variant="bad" className="mt-1">{j.plUpdatedDaysAgo} days old</Badge> : <Muted>{j.plUpdatedDaysAgo} days ago</Muted>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <div className="space-y-2 lg:hidden">
          {mine.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}?tab=commercial`} className="block border border-border px-4 py-3 hover:bg-muted">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold">{j.name}</div>
                  <div className="text-[12.5px] text-muted-foreground">{j.location}</div>
                </div>
                <MarginCell j={j} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                {[
                  ['Contract value', j.contractValue],
                  ['Approved variations', j.approvedVariations],
                  ['Cost to date', j.costToDate],
                  ['Committed cost', j.committedCost],
                  ['Forecast final cost', j.forecastFinalCost],
                ].map(([l, v]) => (
                  <div key={l as string}>
                    <div className="text-muted-foreground">{l}</div>
                    <div className="tnum font-medium">{money(v as number, j.currency)}</div>
                  </div>
                ))}
                <div>
                  <div className="text-muted-foreground">P&L last saved</div>
                  <div className={cn('tnum font-medium', j.plUpdatedDaysAgo > 28 && 'text-bad')}>
                    {dateAgo(j.plUpdatedDaysAgo)}, {j.plUpdatedDaysAgo} days ago
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
