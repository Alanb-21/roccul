import { ClipboardCheck, FileWarning, Leaf, Recycle } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { breeamGcd, waste } from '@/data/company'
import { dateAgo, relDay } from '@/data/demo'
import { jobName, useOps } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { List, Row } from './Safety'

export function HoldPoints({ jobId }: { jobId?: string }) {
  const ops = useOps()
  const { setFlag, persona } = useDemo()
  return (
    <List>
      {ops.holdList
        .filter((h) => !jobId || h.jobId === jobId)
        .sort((a, b) => Number(a.signed) - Number(b.signed) || a.dueIn - b.dueIn)
        .map((h) => (
          <Row
            key={h.id}
            icon={ClipboardCheck}
            tone={h.signed ? 'ok' : h.dueIn <= 0 ? 'warn' : 'primary'}
            title={h.name}
            meta={`${jobName(h.jobId)}. ${h.trade}. ${h.signed ? 'Signed off.' : `Needed ${relDay(h.dueIn)}, before the next trade covers it.`}`}
            right={
              h.signed ? (
                <Badge variant="ok">Signed off</Badge>
              ) : (
                <Button size="sm" variant={h.dueIn <= 0 ? 'default' : 'secondary'} onClick={() => (setFlag(`hold:${h.id}`, 'signed'), toast.success('Hold point signed off', { description: `${h.name}. Signed by ${persona.name}, photos saved to Procore.` }))}>
                  Sign off
                </Button>
              )
            }
          />
        ))}
    </List>
  )
}

export function Quality() {
  const [params, setParams] = useSearchParams()
  const ops = useOps()
  const { setFlag, flags } = useDemo()
  const tab = params.get('tab') ?? 'holds'
  const total = waste.reduce((s, w) => s + w.tonnes, 0)
  const diverted = waste.reduce((s, w) => s + w.tonnes * w.diverted, 0) / total
  return (
    <>
      <PageHeader title="Quality and environment" lede="Inspection hold points, non-conformances and environmental records that back Roccul's ISO 9001 and ISO 14001 certification and BREEAM targets." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={ClipboardCheck} tone="warn" label="Hold points due" value={ops.holdList.filter((h) => !h.signed && h.dueIn <= 2).length} detail="In the next 2 days" />
        <StatCard icon={FileWarning} tone="bad" label="Open non-conformances" value={ops.ncrList.filter((n) => !n.closed).length} />
        <StatCard icon={Recycle} tone="ok" label="Waste diverted from landfill" value={`${Math.round(diverted * 100)}%`} detail={`${total} tonnes across live jobs`} />
        <StatCard icon={Leaf} label="BREEAM evidence, Grand Canal Dock" value={`${breeamGcd.filter((b) => b.done || flags[`breeam:${b.id}`]).length} of ${breeamGcd.length}`} detail="Targeting Excellent" />
      </div>
      <Tabs value={tab} onValueChange={(t) => setParams({ tab: t }, { replace: true })} className="mt-7">
        <TabsList>
          <TabsTrigger value="holds">Hold points</TabsTrigger>
          <TabsTrigger value="ncr">Non-conformances</TabsTrigger>
          <TabsTrigger value="environment">Environment</TabsTrigger>
        </TabsList>
        <TabsContent value="holds">
          <HoldPoints />
        </TabsContent>
        <TabsContent value="ncr">
          <List>
            {ops.ncrList.map((n) => (
              <Row
                key={n.id}
                icon={FileWarning}
                tone={n.closed ? 'neutral' : 'bad'}
                title={`${n.ref}, ${jobName(n.jobId)}`}
                meta={`${n.issue} Owner: ${n.owner}. Raised ${dateAgo(n.raisedDaysAgo)}.`}
                right={
                  n.closed ? (
                    <Badge>Closed</Badge>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => (setFlag(`ncr:${n.id}`, 'closed'), toast.success(`${n.ref} closed`, { description: 'Corrective work checked and photographed.' }))}>
                      Close
                    </Button>
                  )
                }
              />
            ))}
          </List>
        </TabsContent>
        <TabsContent value="environment">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="text-[16px] font-semibold">Waste by job</h3>
              <ul className="mt-4 space-y-3.5">
                {waste.map((w) => (
                  <li key={w.jobId}>
                    <div className="flex justify-between text-[13.5px]">
                      <span className="font-medium">{jobName(w.jobId)}</span>
                      <span className="tnum text-muted-foreground">
                        {w.tonnes} t, <span className={cn('font-semibold', w.diverted < 0.85 ? 'text-warn' : 'text-ok')}>{Math.round(w.diverted * 100)}% diverted</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-[#eef0f2]">
                      <div className={cn('h-full rounded-full', w.diverted < 0.85 ? 'bg-warn' : 'bg-ok')} style={{ width: `${w.diverted * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] text-muted-foreground">From waste contractor dockets, uploaded monthly.</p>
            </Card>
            <Card className="p-5">
              <h3 className="text-[16px] font-semibold">BREEAM evidence, Grand Canal Dock</h3>
              <ul className="mt-3 space-y-1.5">
                {breeamGcd.map((b) => {
                  const done = b.done || !!flags[`breeam:${b.id}`]
                  return (
                    <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted px-3.5 py-2.5 text-[13.5px]">
                      <span>{b.name}</span>
                      {done ? (
                        <Badge variant="ok">Filed</Badge>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => (setFlag(`breeam:${b.id}`, 'done'), toast.success('Evidence filed for the BREEAM assessor'))}>
                          Mark filed
                        </Button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}
