import { Trophy } from 'lucide-react'
import { PageHeader, SectionTitle, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { tenderOdds, tenders, type TenderStage } from '@/data/company'
import { GBP_TO_EUR, money, relDay, toEur } from '@/data/demo'
import { cn } from '@/lib/utils'

const STAGES: TenderStage[] = ['Enquiry', 'Pricing', 'Submitted', 'Won']

export function Tenders() {
  const open = tenders.filter((t) => t.stage !== 'Won')
  const pipeline = open.reduce((s, t) => s + toEur(t.value, t.currency), 0)
  const weighted = open.reduce((s, t) => s + toEur(t.value, t.currency) * tenderOdds[t.stage], 0)
  return (
    <>
      <PageHeader title="Tenders" lede="Every opportunity from enquiry to award, across offices, industrial, education, hospitality and retail. Subcontract package returns come in from the estimating folder on SharePoint." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <StatCard icon={Trophy} label="Open pipeline" value={money(pipeline, 'EUR', true)} detail={`${open.length} tenders`} />
        <StatCard icon={Trophy} tone="primary" label="Weighted by stage" value={money(weighted, 'EUR', true)} detail="Enquiry 15%, pricing 30%, submitted 40%" />
        <StatCard icon={Trophy} tone="warn" label="Due in the next 10 days" value={tenders.filter((t) => t.stage === 'Pricing' && t.dueIn <= 10).length} detail="Tender returns" />
      </div>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">UK tenders converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>
      <div className="mt-9 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((st) => {
          const list = tenders.filter((t) => t.stage === st).sort((a, b) => a.dueIn - b.dueIn)
          return (
            <section key={st}>
              <SectionTitle aside={<span className="text-[13px] text-muted-foreground">{list.length}</span>}>{st}</SectionTitle>
              <div className="space-y-3">
                {list.map((t) => (
                  <Card key={t.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="neutral">{t.sector}</Badge>
                      <span className={cn('text-[12px] font-semibold', st !== 'Won' && t.dueIn <= 5 ? 'text-bad' : 'text-muted-foreground')}>
                        {st === 'Won' ? `Starts ${relDay(t.dueIn)}` : st === 'Submitted' ? `Decision ${relDay(t.dueIn)}` : `Due ${relDay(t.dueIn)}`}
                      </span>
                    </div>
                    <div className="mt-2.5 text-[14.5px] font-semibold leading-snug">{t.title}</div>
                    <div className="mt-1 text-[13px] text-muted-foreground">
                      {t.location}
                      {t.sqft ? `, ${t.sqft.toLocaleString('en-IE')} sq ft` : ''}. {t.form}.
                    </div>
                    <div className="tnum mt-2.5 text-[18px] font-bold">{money(t.value, t.currency, true)}</div>
                    <p className="mt-1.5 text-[13px] leading-snug text-foreground/80">{t.note}</p>
                    <div className="mt-2 text-[12px] text-muted-foreground">Lead: {t.lead}</div>
                  </Card>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
