import { CheckCircle2, Circle, ClipboardCheck, Download, FileQuestion, FileText, HardHat, MessageSquare, Plus, ShieldAlert, Users, Wrench } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { DiaryDialog, download, IncidentDialog, InspectionDialog, PermitDialog, RamsDialog, RequestDialog, SnagDialog, ToolboxDialog } from '@/components/app/actions'
import { Fresh, SectionTitle } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { dateAgo, dateIn, fmtDate, NOW, pct, relDay } from '@/data/demo'
import { contractForm, sqft } from '@/data/money'
import { bcarJobs, drawings, HANDOVER, rfis } from '@/data/ops'
import type { Job } from '@/data/types'
import { flag, margin } from '@/lib/calc'
import { subName, useOps } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { HoldPoints } from './Quality'
import { List, Row } from './Safety'

function Head({ title, aside, action }: { title: string; aside?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-2 px-1 first:mt-0">
      <h3 className="text-[16px] font-bold">{title}</h3>
      <div className="flex items-center gap-3">
        {aside}
        {action}
      </div>
    </div>
  )
}

export function SiteTab({ j }: { j: Job }) {
  const ops = useOps()
  const { added, setFlag } = useDemo()
  const [permit, setPermit] = useState(false)
  const [diary, setDiary] = useState(false)
  const [talk, setTalk] = useState(false)
  const permits = ops.permitList.filter((p) => p.jobId === j.id)
  const notes = added.diary.filter((d) => d.jobId === j.id)
  const talks = added.toolbox.filter((t) => t.jobId === j.id)
  const headcount = j.subcontractors.reduce((s, x) => s + x.onSite, 0)
  return (
    <div>
      <Head title="Permits to work" action={<Button size="sm" onClick={() => setPermit(true)}><Plus /> Issue permit</Button>} />
      <List>
        {permits.map((p) => {
          const late = p.open && p.validUntil.includes('yesterday')
          return (
            <Row
              key={p.id}
              icon={FileText}
              tone={!p.open ? 'neutral' : late ? 'bad' : 'primary'}
              title={`${p.type}, ${p.location}`}
              meta={`${p.holder}. ${p.open ? `Valid until ${p.validUntil}.` : 'Closed.'} ${p.conditions}`}
              right={
                p.open ? (
                  <Button size="sm" variant={late ? 'default' : 'secondary'} onClick={() => (setFlag(`permit:${p.id}`, 'closed'), toast.success('Permit closed'))}>
                    Close
                  </Button>
                ) : (
                  <Badge>Closed</Badge>
                )
              }
            />
          )
        })}
        {permits.length === 0 && <Row title="No permits issued" meta="Issue one before hot works, isolations or work at height." />}
      </List>

      <Head title="Daily log" aside={<Fresh source="Procore daily log" hoursAgo={notes.length ? 0 : j.lastLogHoursAgo} />} action={<Button size="sm" variant="secondary" onClick={() => setDiary(true)}><Plus /> Add entry</Button>} />
      <Card className="px-5 py-4">
        <ul className="space-y-3">
          {[...notes.map((n) => ({ id: n.id, who: n.author, when: 'Just now', text: n.text, flagged: false })), ...j.logs.slice(0, 3).map((l) => ({ id: l.id, who: l.author, when: l.daysAgo === 0 ? `Today, ${l.time}` : `${dateAgo(l.daysAgo)}, ${l.time}`, text: l.text, flagged: !!l.flagged }))].map((l) => (
            <li key={l.id} className="flex gap-3">
              <MessageSquare className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-[12px] text-muted-foreground">
                  <span className="font-semibold text-foreground">{l.who}</span> {l.when}
                </div>
                <div className={cn('mt-0.5 text-[14px] leading-relaxed', l.flagged && 'font-medium text-warn')}>{l.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Head title="Toolbox talks" action={<Button size="sm" variant="secondary" onClick={() => setTalk(true)}><Plus /> Record talk</Button>} />
      <List>
        {talks.map((t) => (
          <Row key={t.id} icon={Users} tone="ok" title={t.topic} meta={`Today. ${t.attendees} people signed on.`} />
        ))}
        <Row icon={Users} tone="neutral" title="Housekeeping and fire routes" meta={`${dateAgo(7)}. ${Math.max(8, headcount - 6)} people signed on.`} />
      </List>

      <Head title={`On site today, ${headcount} people`} aside={<Fresh source="Procore daily log" hoursAgo={j.lastLogHoursAgo} />} />
      <List>
        {[...j.subcontractors]
          .sort((a, b) => b.onSite - a.onSite)
          .map((s) => (
            <Row key={s.company} icon={HardHat} tone="neutral" title={s.company} meta={s.trade} right={<span className="tnum text-[16px] font-bold">{s.onSite}</span>} />
          ))}
      </List>

      <PermitDialog jobId={j.id} open={permit} onClose={() => setPermit(false)} />
      <DiaryDialog jobId={j.id} open={diary} onClose={() => setDiary(false)} />
      <ToolboxDialog jobId={j.id} open={talk} onClose={() => setTalk(false)} />
    </div>
  )
}

export function SafetyTab({ j }: { j: Job }) {
  const ops = useOps()
  const { persona, setFlag } = useDemo()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const [incident, setIncident] = useState(false)
  const rams = ops.ramsList.filter((r) => r.jobId === j.id)
  const insp = ops.inspectionList.filter((i) => i.jobId === j.id)
  const incidents = ops.incidentList.filter((i) => i.jobId === j.id)
  const canReview = persona.role === 'hs' || persona.role === 'director'
  return (
    <div>
      <Head title="RAMS" />
      <List>
        {rams.map((r) => (
          <Row
            key={r.id}
            icon={HardHat}
            tone={r.status === 'review' ? 'warn' : r.status === 'returned' ? 'bad' : 'ok'}
            title={r.title}
            meta={`${subName(r.subId)}, revision ${r.rev}.${r.status === 'returned' && r.note ? ` Returned: ${r.note}` : ''}`}
            right={
              r.status === 'review' && canReview ? (
                <Button size="sm" onClick={() => setDialog(<RamsDialog r={r} onClose={() => setDialog(null)} />)}>
                  Review
                </Button>
              ) : (
                <Badge variant={r.status === 'approved' ? 'ok' : r.status === 'review' ? 'warn' : 'bad'}>{r.status === 'approved' ? 'Approved' : r.status === 'review' ? 'With EHSQ' : 'Returned'}</Badge>
              )
            }
          />
        ))}
        {rams.length === 0 && <Row title="No RAMS on file for this job yet" />}
      </List>

      <Head title="Inspections" />
      <List>
        {insp.map((i) => (
          <Row
            key={i.id}
            icon={ClipboardCheck}
            tone={i.result ? 'ok' : i.dueIn < 0 ? 'bad' : i.dueIn === 0 ? 'warn' : 'neutral'}
            title={`${i.name}${i.form ? `, ${i.form}` : ''}`}
            meta={i.result ? 'Done today.' : `${i.frequency}. Due ${relDay(i.dueIn)}.`}
            right={
              i.result ? (
                <Badge variant="ok">Done</Badge>
              ) : (
                <Button size="sm" variant={i.dueIn <= 0 ? 'default' : 'secondary'} onClick={() => setDialog(<InspectionDialog i={i} onClose={() => setDialog(null)} />)}>
                  Record
                </Button>
              )
            }
          />
        ))}
        {insp.length === 0 && <Row title="No inspections scheduled" />}
      </List>

      <Head title="Hold points" />
      <HoldPoints jobId={j.id} />

      <Head title="Incidents and near misses" action={<Button size="sm" variant="secondary" onClick={() => setIncident(true)}><Plus /> Log</Button>} />
      <List>
        {incidents.map((x) => (
          <Row
            key={x.id}
            icon={ShieldAlert}
            tone={x.closed ? 'neutral' : 'warn'}
            title={x.kind}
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
        {incidents.length === 0 && <Row title="Nothing logged in the last 30 days" />}
      </List>
      <IncidentDialog open={incident} onClose={() => setIncident(false)} jobId={j.id} />
      {dialog}
    </div>
  )
}

export function SnagsTab({ j }: { j: Job }) {
  const ops = useOps()
  const { setFlag } = useDemo()
  const [adding, setAdding] = useState(false)
  const [show, setShow] = useState<'open' | 'all'>('open')
  const list = ops.snagList.filter((s) => s.jobId === j.id)
  const shown = list.filter((s) => show === 'all' || s.status !== 'closed')
  const counts = { open: list.filter((s) => s.status === 'open').length, fixed: list.filter((s) => s.status === 'fixed').length, closed: list.filter((s) => s.status === 'closed').length }
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full bg-[#e9eaed] p-1">
          {(['open', 'all'] as const).map((f) => (
            <button key={f} onClick={() => setShow(f)} className={cn('rounded-full px-4 py-1.5 text-[13px] font-semibold transition', show === f ? 'bg-background shadow-[0_1px_3px_rgba(52,54,57,0.12)]' : 'text-muted-foreground')}>
              {f === 'open' ? `Open and fixed (${counts.open + counts.fixed})` : `All (${list.length})`}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus /> Add snag
        </Button>
      </div>
      <List>
        {shown.map((s) => (
          <Row
            key={s.id}
            icon={Wrench}
            tone={s.status === 'closed' ? 'neutral' : s.status === 'fixed' ? 'ok' : 'warn'}
            title={`${s.ref} ${s.item}`}
            meta={`${s.location}. ${subName(s.subId)}. Raised by ${s.raisedBy.toLowerCase() === 'roccul' ? 'Roccul' : `the ${s.raisedBy.toLowerCase()}`} ${s.raisedDaysAgo === 0 ? 'today' : dateAgo(s.raisedDaysAgo)}.`}
            right={
              s.status === 'open' ? (
                <Button size="sm" variant="secondary" onClick={() => (setFlag(`snag:${s.id}`, 'fixed'), toast.success(`${s.ref} marked fixed`, { description: 'Ready for you to check and close.' }))}>
                  Mark fixed
                </Button>
              ) : s.status === 'fixed' ? (
                <Button size="sm" onClick={() => (setFlag(`snag:${s.id}`, 'closed'), toast.success(`${s.ref} closed`))}>
                  Check and close
                </Button>
              ) : (
                <Badge>Closed</Badge>
              )
            }
          />
        ))}
        {shown.length === 0 && <Row title="No open snags" meta="Snags raised on the walk round appear here with who is fixing them." />}
      </List>
      <SnagDialog jobId={j.id} open={adding} onClose={() => setAdding(false)} nextRef={list.length + 1} />
    </div>
  )
}

export function HandoverTab({ j }: { j: Job }) {
  const ops = useOps()
  const { setFlag, flags } = useDemo()
  const items = HANDOVER.filter((h) => (!h.country || h.country === j.country) && (!h.bcarOnly || bcarJobs.includes(j.id)))
  const done = new Set(ops.handover(j.id))
  const snagsOpen = ops.snagList.filter((s) => s.jobId === j.id && s.status !== 'closed').length
  const isDone = (id: string) => (id === 'snags' ? snagsOpen === 0 && done.has(id) : done.has(id))
  const count = items.filter((i) => isDone(i.id)).length
  const exportIndex = () => {
    const rows = items.map((i) => `<tr><td>${i.name}</td><td>${i.detail}</td><td>${i.owner}</td><td>${isDone(i.id) ? 'Received' : 'Outstanding'}</td></tr>`).join('')
    download(
      `${j.name} handover index.html`,
      `<!doctype html><meta charset="utf-8"><title>${j.name} handover index</title><style>body{font-family:Arial,sans-serif;color:#343639;margin:40px}h1{color:#0000FE}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left;font-size:14px}</style><h1>${j.name}</h1><p>${j.location}. Handover index printed ${fmtDate(NOW, true)}. ${count} of ${items.length} items received.</p><table><tr><th>Item</th><th>Detail</th><th>From</th><th>Status</th></tr>${rows}</table><p style="margin-top:24px;font-size:12px">Roccul Limited, 2nd Floor, 2 Georges Dock, IFSC, Dublin 1.</p>`,
    )
    toast.success('Handover index downloaded')
  }
  return (
    <div>
      <Card className="mb-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[13.5px] font-medium text-muted-foreground">Handover pack</div>
            <div className="tnum mt-1 text-[28px] font-bold leading-none">
              {count} of {items.length} received
            </div>
          </div>
          <Button variant="secondary" onClick={exportIndex}>
            <Download /> Download handover index
          </Button>
        </div>
        <div className="mt-4 h-2 rounded-full bg-[#eef0f2]">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(count / items.length) * 100}%` }} />
        </div>
        {bcarJobs.includes(j.id) && <p className="mt-3 text-[13px] text-muted-foreground">This job needed a Fire Safety Certificate, so the assigned certifier lodges a Certificate of Compliance on Completion on the BCMS before the client occupies.</p>}
      </Card>
      <List>
        {items.map((i) => {
          const ok = isDone(i.id)
          const blocked = i.id === 'snags' && snagsOpen > 0
          return (
            <Row
              key={i.id}
              icon={ok ? CheckCircle2 : Circle}
              tone={ok ? 'ok' : 'neutral'}
              title={i.name}
              meta={`${i.detail}. From ${i.owner}.${blocked ? ` ${snagsOpen} snags still open.` : ''}`}
              right={
                ok ? (
                  <Badge variant="ok">Received</Badge>
                ) : blocked ? (
                  <Badge variant="warn">{snagsOpen} open</Badge>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => (setFlag(`handover:${j.id}:${i.id}`, 'done'), toast.success(`${i.name} filed in the handover pack`))} disabled={!!flags[`handover:${j.id}:${i.id}`]}>
                    Mark received
                  </Button>
                )
              }
            />
          )
        })}
      </List>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">{j.country === 'IE' ? 'The Safety File goes to the PSDP, who hands it to the client.' : 'The health and safety file goes to the principal designer for the client.'}</p>
    </div>
  )
}

export function DocumentsTab({ j }: { j: Job }) {
  const ops = useOps()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const dws = drawings.filter((d) => d.jobId === j.id)
  const rf = rfis.filter((r) => r.jobId === j.id)
  const report = () => {
    const openRfis = rf.filter((r) => !r.answered)
    const snagsOpen = ops.snagList.filter((s) => s.jobId === j.id && s.status !== 'closed').length
    const stages = j.stages
      .map((s) => `<tr><td>${s.name}</td><td>${s.complete ? 'Complete' : s.actualStart !== undefined ? 'In progress' : 'Not started'}</td><td>Week ${Math.floor(s.plannedEnd / 7) + 1}</td></tr>`)
      .join('')
    download(
      `${j.name} weekly report ${fmtDate(NOW)}.html`,
      `<!doctype html><meta charset="utf-8"><title>${j.name} weekly report</title><style>body{font-family:Arial,sans-serif;color:#343639;margin:40px;max-width:760px}h1{color:#0000FE;margin-bottom:4px}h2{font-size:16px;margin-top:28px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left;font-size:14px}.k{display:inline-block;margin-right:28px}.k b{display:block;font-size:22px}</style>
<h1>${j.name}</h1><p>${j.location}. Weekly progress report, week ending ${fmtDate(NOW, true)}. ${contractForm[j.id]}, ${sqft[j.id].toLocaleString('en-IE')} sq ft.</p>
<div><span class="k">Programme<b>${j.daysVariance === 0 ? 'On time' : `${Math.abs(j.daysVariance)} days ${j.daysVariance < 0 ? 'behind' : 'ahead'}`}</b></span><span class="k">Current stage<b>${j.stage}</b></span><span class="k">On site today<b>${j.subcontractors.reduce((s, x) => s + x.onSite, 0)}</b></span></div>
<h2>Programme</h2><table><tr><th>Stage</th><th>Status</th><th>Planned finish</th></tr>${stages}</table>
<h2>This week</h2><ul>${j.logs.slice(0, 4).map((l) => `<li>${l.text}</li>`).join('')}</ul>
<h2>Waiting on the design team</h2><ul>${openRfis.map((r) => `<li>${r.ref}: ${r.subject}. Reply due ${dateIn(r.dueIn)}.</li>`).join('') || '<li>Nothing outstanding.</li>'}</ul>
<h2>Snags</h2><p>${snagsOpen} open.</p>
<p style="margin-top:32px;font-size:12px">Roccul Limited, 2nd Floor, 2 Georges Dock, IFSC, Dublin 1. Create | Construct | Complete.</p>`,
    )
    toast.success('Weekly client report downloaded', { description: 'Programme, progress, RFIs and snags. No cost or margin.' })
  }
  return (
    <div>
      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <div className="text-[15px] font-semibold">Weekly client report</div>
          <div className="text-[13.5px] text-muted-foreground">Programme, this week's progress, open RFIs and snags, from the live data. Cost and margin left out.</div>
        </div>
        <Button onClick={report}>
          <Download /> Download report
        </Button>
      </Card>
      <SectionTitle aside={<Fresh source="Procore" hoursAgo={2} />}>Drawing register</SectionTitle>
      <List>
        {dws.map((d) => (
          <Row key={d.id} icon={FileText} tone="neutral" title={`${d.number} ${d.title}`} meta={`Current revision ${d.rev}, issued ${dateAgo(d.daysAgo)}.`} right={<Badge variant="primary">Rev {d.rev}</Badge>} />
        ))}
        {dws.length === 0 && <Row title="No drawings issued to this job in Procore yet" />}
      </List>
      <div className="mt-7">
        <SectionTitle>RFIs</SectionTitle>
        <List>
          {rf.map((r) => {
            const overdue = !r.answered && r.dueIn < 0
            return (
              <Row
                key={r.id}
                icon={FileQuestion}
                tone={r.answered ? 'ok' : overdue ? 'bad' : 'primary'}
                title={`${r.ref} ${r.subject}`}
                meta={`To the ${r.to.toLowerCase()}. Raised ${dateAgo(r.raisedDaysAgo)}. ${r.answered ? 'Answered.' : overdue ? `Reply overdue since ${dateAgo(-r.dueIn)}.` : `Reply due ${dateIn(r.dueIn)}.`}`}
                right={
                  r.answered ? (
                    <Badge variant="ok">Answered</Badge>
                  ) : overdue && !ops.requested(`rfi:${r.id}`) ? (
                    <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `rfi:${r.id}`, to: r.to, contact: 'Design team', what: `Reply to ${r.ref}`, detail: `we still need a reply to ${r.ref}, ${r.subject.toLowerCase()}. It is now holding up work on site.` }} onClose={() => setDialog(null)} />)}>
                      Chase
                    </Button>
                  ) : (
                    <Badge variant={overdue ? 'primary' : 'neutral'}>{overdue ? 'Chased' : 'Open'}</Badge>
                  )
                }
              />
            )
          })}
          {rf.length === 0 && <Row title="No RFIs on this job" />}
        </List>
      </div>
      {dialog}
    </div>
  )
}

export function jobSummary(j: Job) {
  return `${contractForm[j.id]}. ${sqft[j.id].toLocaleString('en-IE')} sq ft. ${flag(j)}, margin ${pct(margin(j))}.`
}
