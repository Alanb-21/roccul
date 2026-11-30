import { ClipboardCheck, FileText, HardHat, Plus, ShieldAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { IncidentDialog, InspectionDialog, RamsDialog, RequestDialog } from '@/components/app/actions'
import { Fresh, PageHeader, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { dateAgo, relDay } from '@/data/demo'
import { CERTS, certState, people } from '@/data/ops'
import { jobName, subName, useOps } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

export function Row({ icon: Icon, tone, title, meta, right, children, onClick }: { icon?: typeof HardHat; tone?: 'bad' | 'warn' | 'ok' | 'primary' | 'neutral'; title: ReactNode; meta?: ReactNode; right?: ReactNode; children?: ReactNode; onClick?: () => void }) {
  return (
    <li onClick={onClick} className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4', onClick && 'cursor-pointer transition-colors hover:bg-[#f8f8fa]')}>
      <div className="flex min-w-0 flex-1 basis-[260px] items-start gap-3.5">
        {Icon && (
          <span
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-full',
              tone === 'bad' && 'bg-bad-tint text-bad',
              tone === 'warn' && 'bg-warn-tint text-warn',
              tone === 'ok' && 'bg-ok-tint text-ok',
              (tone === 'primary' || !tone) && 'bg-primary-tint text-primary',
              tone === 'neutral' && 'bg-muted text-muted-foreground',
            )}
          >
            <Icon className="size-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <div className="text-[14.5px] font-semibold">{title}</div>
          {meta && <div className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{meta}</div>}
          {children}
        </div>
      </div>
      {right && <div className="ml-[54px] flex flex-wrap items-center gap-2 sm:ml-0">{right}</div>}
    </li>
  )
}

export function List({ children }: { children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">{children}</ul>
    </Card>
  )
}

export function Safety({ jobFilter }: { jobFilter?: string }) {
  const [params, setParams] = useSearchParams()
  const { setFlag } = useDemo()
  const ops = useOps()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const [logIncident, setLogIncident] = useState(false)
  const close = () => setDialog(null)
  const inJob = <T extends { jobId: string }>(x: T) => !jobFilter || x.jobId === jobFilter
  const ramsList = ops.ramsList.filter(inJob).sort((a, b) => ['review', 'returned', 'approved'].indexOf(a.status) - ['review', 'returned', 'approved'].indexOf(b.status))
  const permitsOpen = ops.permitList.filter(inJob).filter((p) => p.open)
  const insp = ops.inspectionList.filter(inJob).sort((a, b) => a.dueIn - b.dueIn)
  const incidents = ops.incidentList.filter(inJob)
  const tab = params.get('tab') ?? 'rams'
  const expiredCerts = people.flatMap((p) => Object.entries(p.certs).filter(([, d]) => (d ?? 1) < 0).map(([c]) => ({ p, c })))

  return (
    <>
      <PageHeader title="Safety" lede="RAMS, permits, inspections and incidents for every site, with training records for the whole team. RealSafe inductions and sign-ins feed straight in." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={HardHat} tone="warn" label="RAMS to review" value={ramsList.filter((r) => r.status === 'review').length} fresh={<Fresh source="Procore" hoursAgo={1} />} />
        <StatCard icon={FileText} label="Permits open" value={permitsOpen.length} detail={`${permitsOpen.filter((p) => p.validUntil.includes('yesterday')).length} past their time`} />
        <StatCard icon={ClipboardCheck} tone={insp.some((i) => i.dueIn < 0) ? 'bad' : 'ok'} label="Inspections overdue" value={insp.filter((i) => i.dueIn < 0).length} detail={`${insp.filter((i) => i.dueIn === 0).length} due today`} />
        <StatCard icon={ShieldAlert} tone={incidents.some((i) => !i.closed) ? 'warn' : 'ok'} label="Incidents open" value={incidents.filter((i) => !i.closed).length} detail={`${incidents.length} in the last 30 days`} />
      </div>

      <Tabs value={tab} onValueChange={(t) => setParams({ tab: t }, { replace: true })} className="mt-7">
        <TabsList>
          <TabsTrigger value="rams">RAMS</TabsTrigger>
          <TabsTrigger value="permits">Permits</TabsTrigger>
          <TabsTrigger value="inspections">Inspections</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
        </TabsList>

        <TabsContent value="rams">
          <List>
            {ramsList.map((r) => (
              <Row
                key={r.id}
                icon={HardHat}
                tone={r.status === 'review' ? 'warn' : r.status === 'returned' ? 'bad' : 'ok'}
                title={r.title}
                meta={`${subName(r.subId)}, revision ${r.rev}. ${jobName(r.jobId)}. Submitted ${dateAgo(r.submittedDaysAgo)}.${r.status === 'returned' && r.note ? ` Returned: ${r.note}` : ''}`}
                right={
                  r.status === 'review' ? (
                    <Button size="sm" onClick={() => setDialog(<RamsDialog r={r} onClose={close} />)}>
                      Review
                    </Button>
                  ) : (
                    <Badge variant={r.status === 'approved' ? 'ok' : 'bad'}>{r.status === 'approved' ? 'Approved' : 'Returned'}</Badge>
                  )
                }
              />
            ))}
          </List>
        </TabsContent>

        <TabsContent value="permits">
          <List>
            {ops.permitList.filter(inJob).map((p) => {
              const late = p.open && p.validUntil.includes('yesterday')
              return (
                <Row
                  key={p.id}
                  icon={FileText}
                  tone={!p.open ? 'neutral' : late ? 'bad' : 'primary'}
                  title={`${p.type}, ${p.location}`}
                  meta={`${p.holder}. ${jobName(p.jobId)}. ${p.open ? `Valid until ${p.validUntil}.` : 'Closed.'} ${p.conditions}`}
                  right={
                    p.open ? (
                      <Button size="sm" variant={late ? 'default' : 'secondary'} onClick={() => (setFlag(`permit:${p.id}`, 'closed'), toast.success('Permit closed', { description: `${p.type}, ${p.location}.` }))}>
                        Close permit
                      </Button>
                    ) : (
                      <Badge>Closed</Badge>
                    )
                  }
                />
              )
            })}
          </List>
          <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Permits are issued by the site manager on each job page.</p>
        </TabsContent>

        <TabsContent value="inspections">
          <List>
            {insp.map((i) => (
              <Row
                key={i.id}
                icon={ClipboardCheck}
                tone={i.result ? 'ok' : i.dueIn < 0 ? 'bad' : i.dueIn === 0 ? 'warn' : 'neutral'}
                title={`${i.name}${i.form ? `, ${i.form}` : ''}`}
                meta={`${jobName(i.jobId)}. ${i.frequency}. ${i.result ? `Done today, ${i.result === 'pass' ? 'all in order' : 'with actions'}.` : `Last done ${dateAgo(i.lastDaysAgo)} by ${i.by}. Due ${relDay(i.dueIn)}.`}`}
                right={
                  i.result ? (
                    <Badge variant={i.result === 'pass' ? 'ok' : 'warn'}>{i.result === 'pass' ? 'Done' : 'Actions'}</Badge>
                  ) : (
                    <Button size="sm" variant={i.dueIn <= 0 ? 'default' : 'secondary'} onClick={() => setDialog(<InspectionDialog i={i} onClose={close} />)}>
                      Record
                    </Button>
                  )
                }
              />
            ))}
          </List>
          <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Scaffolds and towers must have been inspected within the previous 7 days. Irish scaffold inspections are recorded on form GA3.</p>
        </TabsContent>

        <TabsContent value="incidents">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setLogIncident(true)}>
              <Plus /> Log incident or near miss
            </Button>
          </div>
          <List>
            {incidents.map((x) => (
              <Row
                key={x.id}
                icon={ShieldAlert}
                tone={x.closed ? 'neutral' : 'warn'}
                title={`${x.kind}, ${jobName(x.jobId)}`}
                meta={`${x.daysAgo === 0 ? 'Today' : dateAgo(x.daysAgo)}. ${x.what} Action: ${x.action}`}
                right={
                  x.closed ? (
                    <Badge>Closed</Badge>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => (setFlag(`incident:${x.id}`, 'closed'), toast.success('Closed out'))}>
                      Close out
                    </Button>
                  )
                }
              />
            ))}
          </List>
        </TabsContent>

        <TabsContent value="training">
          {expiredCerts.length > 0 && (
            <div className="mb-3 rounded-2xl bg-bad-tint px-4 py-3 text-[14px] text-bad">
              <span className="font-semibold">{expiredCerts.length} expired: </span>
              {expiredCerts.map(({ p, c }) => `${p.name} ${c}`).join(', ')}. Safe Pass must be renewed every 4 years.
            </div>
          )}
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border text-left text-[12px] font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Person</th>
                  {CERTS.map((c) => (
                    <th key={c} className="px-2 py-3 text-center">
                      {c}
                    </th>
                  ))}
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {people.map((p) => {
                  const worst = Object.entries(p.certs).find(([, d]) => (d ?? 1) < 0)
                  return (
                    <tr key={p.id}>
                      <td className="px-5 py-3">
                        <div className="font-semibold">{p.name}</div>
                        <div className="text-[12px] text-muted-foreground">{p.role}</div>
                      </td>
                      {CERTS.map((c) => {
                        const st = certState(p.certs[c])
                        return (
                          <td key={c} className="px-2 py-3 text-center">
                            {st === 'na' ? (
                              <span className="text-subtle">-</span>
                            ) : (
                              <span
                                title={st === 'expired' ? `Expired ${relDay(p.certs[c]!)}` : `Expires ${relDay(p.certs[c]!)}`}
                                className={cn('inline-block min-w-[64px] rounded-full px-2 py-1 text-[11.5px] font-semibold', st === 'valid' && 'bg-ok-tint text-ok', st === 'expiring' && 'bg-warn-tint text-warn', st === 'expired' && 'bg-bad-tint text-bad')}
                              >
                                {st === 'valid' ? 'In date' : st === 'expiring' ? `${p.certs[c]} days` : 'Expired'}
                              </span>
                            )}
                          </td>
                        )
                      })}
                      <td className="px-5 py-3 text-right">
                        {worst &&
                          (ops.requested(`cert:${p.id}:${worst[0]}`) ? (
                            <span className="text-[12.5px] font-semibold text-ok">Reminded</span>
                          ) : (
                            <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `cert:${p.id}:${worst[0]}`, to: 'Roccul', contact: p.name, what: `${worst[0]} renewal`, detail: `your ${worst[0]} has expired. Please book the renewal and send the new card or certificate to Siobhan.` }} onClose={close} />)}>
                              Remind
                            </Button>
                          ))}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
          <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Safe Pass for Irish sites, CSCS for UK sites. Amber means it expires within 60 days.</p>
        </TabsContent>
      </Tabs>
      <IncidentDialog open={logIncident} onClose={() => setLogIncident(false)} jobId={jobFilter} />
      {dialog}
    </>
  )
}
