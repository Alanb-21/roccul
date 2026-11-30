import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileQuestion,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HardHat,
  Receipt,
  ShieldAlert,
  Trophy,
  Truck,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { DiaryDialog, InspectionDialog, InvoiceDialog, RamsDialog, RequestDialog, SubPayDialog, ValuationDialog, VariationDialog } from '@/components/app/actions'
import { PageHeader, SectionTitle } from '@/components/app/bits'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { accreditations, insurances, tenders } from '@/data/company'
import { dateAgo, dateIn, money, NOW, relDay } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById } from '@/data/jobs'
import { completedRetentions, subPaymentCalc } from '@/data/money'
import { people, rfis, subById, subcontractors } from '@/data/ops'
import { hireStats } from '@/lib/calc'
import { jobName, subIssues, subName, useOps } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'
import { greeting, needsAttention } from './Overview'

interface Task {
  id: string
  icon: LucideIcon
  tone: 'bad' | 'warn' | 'primary'
  title: string
  detail: string
  action?: ReactNode
  to?: string
}

function TaskRow({ t }: { t: Task }) {
  const body = (
    <>
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', t.tone === 'bad' ? 'bg-bad-tint text-bad' : t.tone === 'warn' ? 'bg-warn-tint text-warn' : 'bg-primary-tint text-primary')}>
        <t.icon className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold">{t.title}</span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-foreground/80">{t.detail}</span>
      </span>
    </>
  )
  return (
    <li className="flex flex-wrap items-center gap-x-3.5 gap-y-2 px-5 py-4">
      {t.to && !t.action ? (
        <Link to={t.to} className="group flex min-w-0 flex-1 basis-[260px] items-start gap-3.5">
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 basis-[260px] items-start gap-3.5">{body}</div>
      )}
      {t.action && <div className="ml-[54px] flex gap-2 sm:ml-0">{t.action}</div>}
      {t.to && !t.action && (
        <Button asChild size="sm" variant="secondary" className="ml-[54px] sm:ml-0">
          <Link to={t.to}>Open</Link>
        </Button>
      )}
    </li>
  )
}

function TaskList({ tasks, empty }: { tasks: Task[]; empty: string }) {
  if (!tasks.length)
    return (
      <Card className="flex items-center gap-3 px-5 py-5">
        <CheckCircle2 className="size-6 text-ok" />
        <span className="text-[14.5px] font-medium">{empty}</span>
      </Card>
    )
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {tasks.map((t) => (
          <TaskRow key={t.id} t={t} />
        ))}
      </ul>
    </Card>
  )
}

export function Today() {
  const { persona, flags, setFlag, added } = useDemo()
  const ops = useOps()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const close = () => setDialog(null)
  const mine = (jobId: string) => !persona.jobs || persona.jobs.includes(jobId)
  const todo: Task[] = []
  const later: Task[] = []
  const doneToday = Object.keys(flags).filter((k) => !k.startsWith('varvalue') && !k.startsWith('ramsnote')).length + added.permits.length + added.incidents.length + added.snags.length + added.diary.length + added.toolbox.length

  if (persona.role === 'director') {
    needsAttention().forEach((n) => todo.push({ id: n.id, icon: n.icon, tone: n.tone, title: n.title, detail: n.text, to: n.to }))
    tenders
      .filter((t) => (t.stage === 'Pricing' && t.dueIn <= 10) || (t.stage === 'Submitted' && t.dueIn <= 7))
      .forEach((t) => later.push({ id: t.id, icon: Trophy, tone: 'primary', title: t.title, detail: `${t.stage === 'Pricing' ? 'Tender due' : 'Decision expected'} ${relDay(t.dueIn)}, ${money(t.value, t.currency, true)}. ${t.note}`, to: '/tenders' }))
  }

  if (persona.role === 'site') {
    const job = persona.jobs![0]
    ops.permitList
      .filter((p) => p.jobId === job && p.open && p.validUntil.includes('yesterday'))
      .forEach((p) =>
        todo.push({
          id: p.id,
          icon: FileText,
          tone: 'bad',
          title: `${p.type} permit still open from yesterday`,
          detail: `${p.location}, ${p.holder}. Check the area and close it.`,
          action: (
            <Button size="sm" onClick={() => (setFlag(`permit:${p.id}`, 'closed'), toast.success('Permit closed', { description: `${p.type}, ${p.location}.` }))}>
              Close permit
            </Button>
          ),
        }),
      )
    ops.inspectionList
      .filter((i) => i.jobId === job && i.dueIn <= 0)
      .forEach((i) =>
        todo.push({
          id: i.id,
          icon: ClipboardCheck,
          tone: i.dueIn < 0 ? 'bad' : 'warn',
          title: i.name,
          detail: i.dueIn < 0 ? `Overdue by ${-i.dueIn} day. Last done ${dateAgo(i.lastDaysAgo)}.` : `Due today. ${i.frequency}.`,
          action: (
            <Button size="sm" onClick={() => setDialog(<InspectionDialog i={i} onClose={close} />)}>
              Record
            </Button>
          ),
        }),
      )
    if (!added.diary.some((d) => d.jobId === job))
      todo.push({
        id: 'diary',
        icon: FileText,
        tone: 'primary',
        title: "Today's daily log",
        detail: 'Labour, deliveries, progress and anything holding up the work. Posted to Procore.',
        action: (
          <Button size="sm" onClick={() => setDialog(<DiaryDialog jobId={job} open onClose={close} />)}>
            Write log
          </Button>
        ),
      })
    rfis
      .filter((r) => r.jobId === job && !r.answered && r.dueIn < 0)
      .forEach((r) =>
        todo.push({
          id: r.id,
          icon: FileQuestion,
          tone: 'warn',
          title: `${r.ref} overdue from the ${r.to.toLowerCase()}`,
          detail: `${r.subject}. Reply was due ${dateAgo(-r.dueIn)}.`,
          action: ops.requested(`rfi:${r.id}`) ? (
            <span className="text-[13px] font-semibold text-ok">Chased</span>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `rfi:${r.id}`, to: r.to, contact: 'Design team', what: `Reply to ${r.ref}`, detail: `we still need a reply to ${r.ref}, ${r.subject.toLowerCase()}. It is holding up the ceilings in zone C.` }} onClose={close} />)}>
              Chase
            </Button>
          ),
        }),
      )
    hireItems
      .filter((h) => h.jobId === job && hireStats(h).overdue && !flags[`offhire:${h.id}`])
      .forEach((h) => todo.push({ id: h.id, icon: Truck, tone: 'warn', title: `${h.item} past its off-hire date`, detail: `${h.supplier}, ${hireStats(h).overdueDays} days past.`, to: '/hire' }))
    const openSnags = ops.snagList.filter((s) => s.jobId === job && s.status !== 'closed').length
    if (openSnags) later.push({ id: 'snags', icon: Wrench, tone: 'primary', title: `${openSnags} snags open`, detail: 'Close them as the trades fix them.', to: `/jobs/${job}?tab=snags` })
    ops.holdList.filter((h) => h.jobId === job && !h.signed).forEach((h) => later.push({ id: h.id, icon: ClipboardCheck, tone: 'primary', title: `Hold point: ${h.name}`, detail: `Sign off ${relDay(h.dueIn)} before the next trade covers it.`, to: `/jobs/${job}?tab=safety` }))
  }

  if (persona.role === 'qs') {
    ops.valList
      .filter((v) => mine(v.jobId) && v.status === 'draft')
      .forEach((v) =>
        todo.push({
          id: `val-${v.jobId}`,
          icon: Receipt,
          tone: 'warn',
          title: `Valuation ${v.number} ready to send, ${jobName(v.jobId)}`,
          detail: `Gross ${money(v.gross, jobById(v.jobId).currency)} to date, built from the P&L.`,
          action: (
            <Button size="sm" onClick={() => setDialog(<ValuationDialog val={v} onClose={close} />)}>
              Review and send
            </Button>
          ),
        }),
      )
    ops.subPayList
      .filter((p) => p.status === 'to-certify' && (mine(p.jobId) || persona.role === 'qs'))
      .filter((p) => mine(p.jobId))
      .forEach((p) => {
        const s = subById(p.subId)
        todo.push({
          id: p.id,
          icon: Wallet,
          tone: 'warn',
          title: `${s.name} application ${p.number} to certify`,
          detail: `${jobName(p.jobId)}. ${money(subPaymentCalc(p, s.taxRate, s.country).net, jobById(p.jobId).currency)} net this period.`,
          action: (
            <Button size="sm" onClick={() => setDialog(<SubPayDialog p={p} onClose={close} />)}>
              Certify
            </Button>
          ),
        })
      })
    ops.varList
      .filter((v) => mine(v.jobId) && (v.status === 'to-price' || v.status === 'priced'))
      .forEach((v) =>
        todo.push({
          id: v.id,
          icon: FileSpreadsheet,
          tone: v.status === 'to-price' ? 'warn' : 'primary',
          title: `${v.ref} ${v.status === 'to-price' ? 'to price' : 'priced, not sent'}, ${jobName(v.jobId)}`,
          detail: v.title,
          action: (
            <Button size="sm" variant={v.status === 'to-price' ? 'default' : 'secondary'} onClick={() => setDialog(<VariationDialog v={v} onClose={close} />)}>
              {v.status === 'to-price' ? 'Price' : 'Send'}
            </Button>
          ),
        }),
      )
    ops.valList.filter((v) => mine(v.jobId) && v.status === 'submitted' && v.sentDaysAgo).forEach((v) => later.push({ id: `wait-${v.jobId}`, icon: CalendarClock, tone: 'primary', title: `Valuation ${v.number} with the client, ${jobName(v.jobId)}`, detail: `Sent ${dateAgo(v.sentDaysAgo!)}. Payment due by ${dateIn(30 - v.sentDaysAgo!)}.`, to: '/commercial?tab=valuations' }))
  }

  if (persona.role === 'hs') {
    ops.ramsList
      .filter((r) => r.status === 'review')
      .forEach((r) =>
        todo.push({
          id: r.id,
          icon: HardHat,
          tone: 'warn',
          title: `RAMS to review: ${r.title}`,
          detail: `${subName(r.subId)}, revision ${r.rev}, ${jobName(r.jobId)}. Submitted ${relDay(-r.submittedDaysAgo)}.`,
          action: (
            <Button size="sm" onClick={() => setDialog(<RamsDialog r={r} onClose={close} />)}>
              Review
            </Button>
          ),
        }),
      )
    subIssues()
      .filter((x) => x.doc.name.includes('insurance'))
      .forEach(({ sub, doc, expired }) =>
        todo.push({
          id: `${sub.id}-${doc.name}`,
          icon: ShieldAlert,
          tone: expired ? 'bad' : 'warn',
          title: `${sub.name}: ${doc.name.toLowerCase()} ${expired ? 'expired' : `expires ${relDay(doc.expiresIn!)}`}`,
          detail: expired ? 'Blocked from site sign-in in RealSafe until a new certificate is in.' : 'They will be blocked from site sign-in if it lapses.',
          action: ops.requested(`doc:${sub.id}:${doc.name}`) ? (
            <span className="text-[13px] font-semibold text-ok">Requested</span>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `doc:${sub.id}:${doc.name}`, to: sub.name, contact: sub.contact, what: `Renewed ${doc.name.toLowerCase()}`, detail: `our records show your ${doc.name.toLowerCase()} ${expired ? 'has expired' : `expires on ${dateIn(doc.expiresIn!)}`}.` }} onClose={close} />)}>
              Request
            </Button>
          ),
        }),
      )
    people.forEach((p) =>
      Object.entries(p.certs)
        .filter(([, d]) => (d ?? 99) < 0)
        .forEach(([c]) =>
          todo.push({
            id: `${p.id}-${c}`,
            icon: GraduationCap,
            tone: 'bad',
            title: `${p.name}: ${c} expired`,
            detail: `${p.role}${p.jobId ? `, ${jobName(p.jobId)}` : ''}. Book the renewal course.`,
            action: ops.requested(`cert:${p.id}:${c}`) ? (
              <span className="text-[13px] font-semibold text-ok">Reminder sent</span>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `cert:${p.id}:${c}`, to: 'Roccul', contact: p.name, what: `${c} renewal`, detail: `your ${c} has expired. Please book the renewal and send the new card or certificate to Siobhan.` }} onClose={close} />)}>
                Remind
              </Button>
            ),
          }),
        ),
    )
    ops.incidentList
      .filter((x) => !x.closed)
      .forEach((x) =>
        todo.push({
          id: x.id,
          icon: ShieldAlert,
          tone: 'warn',
          title: `${x.kind} to close out, ${jobName(x.jobId)}`,
          detail: `${x.what} Action: ${x.action}`,
          action: (
            <Button size="sm" variant="secondary" onClick={() => (setFlag(`incident:${x.id}`, 'closed'), toast.success('Closed out', { description: x.action }))}>
              Close out
            </Button>
          ),
        }),
      )
    ops.inspectionList.filter((i) => i.dueIn < 0).forEach((i) => later.push({ id: i.id, icon: ClipboardCheck, tone: 'bad', title: `${i.name} overdue, ${jobName(i.jobId)}`, detail: `Last done ${dateAgo(i.lastDaysAgo)} by ${i.by}. ${i.frequency}.`, to: '/safety?tab=inspections' }))
    if (accreditations[0].nextIn <= 60) later.push({ id: 'nsai', icon: FileText, tone: 'primary', title: `NSAI surveillance audit ${relDay(accreditations[0].nextIn)}`, detail: 'ISO 9001, ISO 14001 and ISO 45001. Records from Safety and Quality are ready for the auditor.', to: '/company' })
  }

  if (persona.role === 'office') {
    ops.invoiceList
      .filter((i) => i.status === 'to-approve')
      .forEach((i) =>
        todo.push({
          id: i.id,
          icon: Receipt,
          tone: i.match === 'matched' ? 'primary' : 'warn',
          title: `${i.supplier}, ${money(i.amount, jobById(i.jobId).currency)}`,
          detail: `${i.description}. ${i.match === 'matched' ? 'Matches the purchase order.' : i.match === 'no-po' ? 'No purchase order.' : i.match === 'price' ? 'Price differs from the purchase order.' : 'Charged after the off-hire date.'}`,
          action: (
            <Button size="sm" variant={i.match === 'matched' ? 'default' : 'secondary'} onClick={() => setDialog(<InvoiceDialog inv={i} onClose={close} />)}>
              {i.match === 'matched' ? 'Approve' : 'Check'}
            </Button>
          ),
        }),
      )
    ops.subPayList
      .filter((p) => p.status === 'certified')
      .forEach((p) => {
        const s = subById(p.subId)
        const c = subPaymentCalc(p, s.taxRate, s.country)
        todo.push({
          id: p.id,
          icon: Wallet,
          tone: 'warn',
          title: `Pay ${s.name}, ${money(c.payable, jobById(p.jobId).currency)}`,
          detail: `${jobName(p.jobId)}. Certified by the QS. ${s.country === 'IE' ? `RCT ${s.taxRate}%` : `CIS ${s.taxRate}%`} deduction ${money(c.deduction, jobById(p.jobId).currency)}.`,
          action: (
            <Button size="sm" onClick={() => setDialog(<SubPayDialog p={p} onClose={close} />)}>
              Pay
            </Button>
          ),
        })
      })
    subcontractors.forEach((s) => {
      const tc = s.docs.find((d) => d.name === 'Tax clearance' && (d.expiresIn ?? 99) < 0)
      if (tc)
        todo.push({
          id: `tc-${s.id}`,
          icon: ShieldAlert,
          tone: 'bad',
          title: `${s.name}: tax clearance not in date`,
          detail: 'Payments are on hold until it is verified again in ROS.',
          action: ops.requested(`doc:${s.id}:Tax clearance`) ? (
            <span className="text-[13px] font-semibold text-ok">Requested</span>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setDialog(<RequestDialog target={{ key: `doc:${s.id}:Tax clearance`, to: s.name, contact: s.contact, what: 'Tax clearance access number', detail: 'your tax clearance shows as not in date when we verify it with Revenue. Please send your current tax clearance access number.' }} onClose={close} />)}>
              Request
            </Button>
          ),
        })
    })
    const d = new Date(NOW)
    const cisDue = d.getDate() <= 19 ? 19 - d.getDate() : new Date(d.getFullYear(), d.getMonth() + 1, 19).getDate() + (new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate())
    later.push({ id: 'cis', icon: CalendarClock, tone: 'primary', title: `CIS monthly return due ${relDay(cisDue)}`, detail: 'UK subcontractor deductions for the tax month, filed with HMRC by the 19th.', to: '/payments?tab=subcontractors' })
    completedRetentions.filter((r) => r.releaseIn <= 30).forEach((r) => later.push({ id: r.id, icon: Wallet, tone: 'primary', title: `Retention release due ${relDay(r.releaseIn)}`, detail: `${r.label}. ${money(r.held, r.currency)} to claim.`, to: '/payments?tab=retentions' }))
    insurances.filter((x) => x.nextIn <= 90).forEach((x) => later.push({ id: x.id, icon: FileText, tone: 'primary', title: `${x.name} renewal ${relDay(x.nextIn)}`, detail: x.detail, to: '/company' }))
  }

  return (
    <>
      <PageHeader
        eyebrow={NOW.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={`${greeting()}, ${persona.name.split(' ')[0]}`}
        lede={todo.length ? `${todo.length} ${todo.length === 1 ? 'thing needs' : 'things need'} you today. Each one can be done from here.` : 'Nothing is waiting on you right now.'}
      />
      <section>
        <SectionTitle aside={doneToday > 0 ? <span className="text-[13px] font-semibold text-ok">{doneToday} done this session</span> : undefined}>To do</SectionTitle>
        <TaskList tasks={todo} empty="All clear. Everything that needed you is done." />
      </section>
      {later.length > 0 && (
        <section className="mt-9">
          <SectionTitle>Coming up</SectionTitle>
          <TaskList tasks={later} empty="" />
        </section>
      )}
      {dialog}
    </>
  )
}
