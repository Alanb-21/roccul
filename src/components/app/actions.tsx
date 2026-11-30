import { Check, Mail, Send } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { dateIn, fmtDate, money, NOW } from '@/data/demo'
import { jobById, jobs } from '@/data/jobs'
import { RETENTION, subPaymentCalc, type Invoice, type SubPayment, type Valuation, type Variation } from '@/data/money'
import { INSPECTION_CHECKS, RAMS_CHECKS, subById, subcontractors, type Inspection, type PermitType, type Rams } from '@/data/ops'
import { subName } from '@/lib/ops'
import { cn } from '@/lib/utils'
import { newId, useDemo } from '@/state'

const input = 'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-[14.5px] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function Checklist({ items, value, onChange }: { items: string[]; value: boolean[]; onChange: (v: boolean[]) => void }) {
  return (
    <ul className="space-y-1.5">
      {items.map((t, i) => (
        <li key={t}>
          <button
            type="button"
            onClick={() => onChange(value.map((x, k) => (k === i ? !x : x)))}
            className={cn('flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors', value[i] ? 'bg-ok-tint' : 'bg-muted hover:bg-[#e9eaed]')}
          >
            <span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border', value[i] ? 'border-ok bg-ok text-white' : 'border-subtle bg-background')}>{value[i] && <Check className="size-3.5" strokeWidth={3} />}</span>
            {t}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Footer({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-wrap justify-end gap-2">{children}</div>
}

function EmailPreview({ to, from, subject, children }: { to: string; from: string; subject: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-muted p-4 text-[14px]">
      <div className="grid grid-cols-[64px_1fr] gap-y-1.5 text-[13px]">
        <span className="text-muted-foreground">To</span>
        <span className="font-medium">{to}</span>
        <span className="text-muted-foreground">From</span>
        <span className="font-medium">{from}, Roccul</span>
        <span className="text-muted-foreground">Subject</span>
        <span className="font-medium">{subject}</span>
      </div>
      <div className="mt-3 border-t border-border pt-3 leading-relaxed">{children}</div>
    </div>
  )
}

function Line({ label, value, strong, tone }: { label: ReactNode; value: ReactNode; strong?: boolean; tone?: 'bad' }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 py-2', strong && 'border-t border-border pt-3')}>
      <span className={cn('text-[14px]', strong && 'font-semibold')}>{label}</span>
      <span className={cn('tnum text-[14.5px]', strong ? 'text-[17px] font-bold' : 'font-semibold', tone === 'bad' && 'text-bad')}>{value}</span>
    </div>
  )
}

// RAMS review

export function RamsDialog({ r, onClose }: { r: Rams | null; onClose: () => void }) {
  const { setFlag, persona } = useDemo()
  const [checks, setChecks] = useState(RAMS_CHECKS.map(() => false))
  const [note, setNote] = useState('')
  if (!r) return null
  const close = () => {
    setChecks(RAMS_CHECKS.map(() => false))
    setNote('')
    onClose()
  }
  const j = jobById(r.jobId)
  return (
    <Dialog open onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Review RAMS</DialogTitle>
          <DialogDescription>
            {r.title}. {subName(r.subId)}, revision {r.rev}, {j.name}.
          </DialogDescription>
        </DialogHeader>
        <Checklist items={RAMS_CHECKS} value={checks} onChange={setChecks} />
        <div className="mt-4">
          <Field label="Comments for the subcontractor">
            <textarea rows={2} className={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Needed if you return it" />
          </Field>
        </div>
        <Footer>
          <Button
            variant="secondary"
            disabled={!note.trim()}
            onClick={() => {
              setFlag(`rams:${r.id}`, 'returned')
              setFlag(`ramsnote:${r.id}`, note.trim())
              toast(`RAMS returned to ${subName(r.subId)}`, { description: 'They have your comments and the work stays on hold until it is resubmitted.' })
              close()
            }}
          >
            Return with comments
          </Button>
          <Button
            disabled={!checks.every(Boolean)}
            onClick={() => {
              setFlag(`rams:${r.id}`, 'approved')
              toast.success('RAMS approved', { description: `${subName(r.subId)} can start. Approved by ${persona.name}, shared to RealSafe for operative sign-on.` })
              close()
            }}
          >
            <Check /> Approve
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Inspections

export function InspectionDialog({ i, onClose }: { i: (Inspection & { checks: keyof typeof INSPECTION_CHECKS }) | null; onClose: () => void }) {
  const { setFlag } = useDemo()
  const items = i ? INSPECTION_CHECKS[i.checks] : []
  const [ok, setOk] = useState<boolean[]>([])
  if (!i) return null
  const value = ok.length === items.length ? ok : items.map(() => false)
  const close = () => {
    setOk([])
    onClose()
  }
  const passed = value.every(Boolean)
  return (
    <Dialog open onOpenChange={(o) => !o && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{i.name}</DialogTitle>
          <DialogDescription>
            {jobById(i.jobId).name}. {i.form ? `Recorded on form ${i.form}. ` : ''}Tick each item that is in order.
          </DialogDescription>
        </DialogHeader>
        <Checklist items={items} value={value} onChange={setOk} />
        <Footer>
          <Button
            onClick={() => {
              setFlag(`insp:${i.id}`, passed ? 'pass' : 'actions')
              toast.success(passed ? 'Inspection recorded, all in order' : 'Inspection recorded with actions', {
                description: passed ? `Next one due ${dateIn(7)}.` : `${value.filter((x) => !x).length} items logged as actions for the site manager.`,
              })
              close()
            }}
          >
            <Check /> Save inspection
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// New permit

export function PermitDialog({ jobId, open, onClose }: { jobId: string; open: boolean; onClose: () => void }) {
  const { add } = useDemo()
  const j = jobById(jobId)
  const subs = subcontractors.filter((s) => s.jobs.includes(jobId))
  const [type, setType] = useState<PermitType>('Hot works')
  const [location, setLocation] = useState('')
  const [holder, setHolder] = useState(subs[0]?.name ?? '')
  const [until, setUntil] = useState('17:00')
  const conditions: Record<PermitType, string> = {
    'Hot works': 'Fire watch for 60 minutes after work stops. Extinguisher at the work point.',
    'Electrical isolation': 'Locked off and tagged. Key held by the authorised person.',
    'Work at height': 'Edge protection or harness with a fixed anchor. Exclusion zone below.',
    'Roof access': 'Access by the agreed route only. Two people at all times.',
    'Ceiling void access': 'Void checked for services before work. Spotter on the floor below.',
  }
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue a permit</DialogTitle>
          <DialogDescription>{j.name}. Valid for today only.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Permit">
            <select className={input} value={type} onChange={(e) => setType(e.target.value as PermitType)}>
              {Object.keys(conditions).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Where">
            <input className={input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Level 3, riser 1" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Issued to">
              <select className={input} value={holder} onChange={(e) => setHolder(e.target.value)}>
                {subs.map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Valid until">
              <input className={input} type="time" value={until} onChange={(e) => setUntil(e.target.value)} />
            </Field>
          </div>
          <div className="rounded-xl bg-muted px-3.5 py-2.5 text-[13.5px]">
            <span className="font-semibold">Conditions: </span>
            {conditions[type]}
          </div>
        </div>
        <Footer>
          <Button
            disabled={!location.trim()}
            onClick={() => {
              add('permits', { id: newId('pt'), jobId, type, location: location.trim(), holder, issuedHoursAgo: 0, validUntil: `${until} today`, open: true, conditions: conditions[type] })
              toast.success(`${type} permit issued`, { description: `${holder}, ${location.trim()}, until ${until}.` })
              setLocation('')
              onClose()
            }}
          >
            Issue permit
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// New incident or near miss

export function IncidentDialog({ open, onClose, jobId }: { open: boolean; onClose: () => void; jobId?: string }) {
  const { add } = useDemo()
  const [job, setJob] = useState(jobId ?? jobs[0].id)
  const [kind, setKind] = useState<'Near miss' | 'First aid' | 'Property damage'>('Near miss')
  const [what, setWhat] = useState('')
  const [action, setAction] = useState('')
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log an incident or near miss</DialogTitle>
          <DialogDescription>Goes to the EHSQ manager and the site manager straight away.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Job">
              <select className={input} value={job} onChange={(e) => setJob(e.target.value)} disabled={!!jobId}>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type">
              <select className={input} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
                <option>Near miss</option>
                <option>First aid</option>
                <option>Property damage</option>
              </select>
            </Field>
          </div>
          <Field label="What happened">
            <textarea rows={2} className={input} value={what} onChange={(e) => setWhat(e.target.value)} />
          </Field>
          <Field label="Action taken">
            <textarea rows={2} className={input} value={action} onChange={(e) => setAction(e.target.value)} />
          </Field>
        </div>
        <Footer>
          <Button
            disabled={!what.trim()}
            onClick={() => {
              add('incidents', { id: newId('ic'), jobId: job, kind, daysAgo: 0, what: what.trim(), action: action.trim() || 'Action to be agreed', closed: false })
              toast.success(`${kind} logged`, { description: `${jobById(job).name}. EHSQ manager notified.` })
              setWhat('')
              setAction('')
              onClose()
            }}
          >
            Log it
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// New snag

export function SnagDialog({ jobId, open, onClose, nextRef }: { jobId: string; open: boolean; onClose: () => void; nextRef: number }) {
  const { add, persona } = useDemo()
  const subs = subcontractors.filter((s) => s.jobs.includes(jobId))
  const [location, setLocation] = useState('')
  const [item, setItem] = useState('')
  const [sub, setSub] = useState(subs[0]?.id ?? 'roccul')
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a snag</DialogTitle>
          <DialogDescription>{jobById(jobId).name}. The subcontractor is sent the snag with its location.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Location">
            <input className={input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Meeting room 2" />
          </Field>
          <Field label="What needs doing">
            <input className={input} value={item} onChange={(e) => setItem(e.target.value)} placeholder="Door closer slamming" />
          </Field>
          <Field label="For">
            <select className={input} value={sub} onChange={(e) => setSub(e.target.value)}>
              {subs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
              <option value="roccul">Roccul</option>
            </select>
          </Field>
        </div>
        <Footer>
          <Button
            disabled={!location.trim() || !item.trim()}
            onClick={() => {
              add('snags', { id: newId('sn'), jobId, ref: `SN-${String(nextRef).padStart(3, '0')}`, location: location.trim(), item: item.trim(), subId: sub, raisedBy: 'Roccul', raisedDaysAgo: 0, status: 'open' })
              toast.success('Snag added', { description: `Sent to ${subName(sub)} by ${persona.name}.` })
              setLocation('')
              setItem('')
              onClose()
            }}
          >
            Add snag
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Request a document

export function RequestDialog({ target, onClose }: { target: { key: string; to: string; contact: string; what: string; detail: string } | null; onClose: () => void }) {
  const { setFlag, persona } = useDemo()
  if (!target) return null
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request {target.what.toLowerCase()}</DialogTitle>
          <DialogDescription>Sent from your Outlook. A reminder goes again in 3 days if nothing comes back.</DialogDescription>
        </DialogHeader>
        <EmailPreview to={`${target.contact}, ${target.to}`} from={persona.name} subject={`${target.what} needed`}>
          Hi {target.contact}, {target.detail} Please send the updated document by reply so we can keep you cleared for site and for payment.
        </EmailPreview>
        <Footer>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setFlag(`req:${target.key}`, 'sent')
              toast.success(`Request sent to ${target.to}`)
              onClose()
            }}
          >
            <Mail /> Send
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Subcontractor payment

export function SubPayDialog({ p, onClose }: { p: (SubPayment & { status: string }) | null; onClose: () => void }) {
  const { setFlag, persona } = useDemo()
  if (!p) return null
  const s = subById(p.subId)
  const j = jobById(p.jobId)
  const c = subPaymentCalc(p, s.taxRate, s.country)
  const tc = s.docs.find((d) => d.name === 'Tax clearance')
  const hold = s.country === 'IE' && tc && (tc.expiresIn ?? 0) < 0
  const certify = p.status === 'to-certify'
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{certify ? 'Certify payment' : 'Pay subcontractor'}</DialogTitle>
          <DialogDescription>
            {s.name}, application {p.number}, {j.name}
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-muted px-4 py-2">
          <Line label="Gross value to date" value={money(p.gross, j.currency)} />
          <Line label={`Less retention, ${RETENTION * 100}%`} value={`-${money(p.gross * RETENTION, j.currency)}`} />
          <Line label="Less previously certified" value={`-${money(p.previous, j.currency)}`} />
          <Line label="Net due this period" value={money(c.net, j.currency)} strong />
          <Line
            label={s.country === 'IE' ? `RCT deduction at ${s.taxRate}%` : `CIS deduction at ${s.taxRate}%${p.labourShare < 1 ? ` on the labour share (${Math.round(p.labourShare * 100)}%)` : ''}`}
            value={`-${money(c.deduction, j.currency)}`}
          />
          <Line label="Paid to subcontractor" value={money(c.payable, j.currency)} strong />
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          {s.country === 'IE'
            ? `RCT rate ${s.taxRate}% as set by Revenue for this subcontractor. On payment, a payment notification is filed through ROS first and the deduction authorisation is sent to ${s.name}.`
            : `CIS deduction at ${s.taxRate}% from the HMRC verification. Included on the CIS monthly return, due by the 19th.`}
        </p>
        {hold && !certify && (
          <div className="mt-3 rounded-xl bg-bad-tint px-3.5 py-2.5 text-[13.5px] text-bad">Payment on hold. {s.name}'s tax clearance is no longer in date. Request it from the Subcontractors page.</div>
        )}
        <Footer>
          {certify ? (
            <Button
              onClick={() => {
                setFlag(`subpay:${p.id}`, 'certified')
                toast.success('Payment certified', { description: `${money(c.net, j.currency)} net to ${s.name}. Sent to the Financial Controller for payment.` })
                onClose()
              }}
            >
              <Check /> Certify {money(c.net, j.currency)}
            </Button>
          ) : (
            <Button
              disabled={!!hold || p.status === 'paid'}
              onClick={() => {
                setFlag(`subpay:${p.id}`, 'paid')
                toast.success(`${money(c.payable, j.currency)} paid to ${s.name}`, {
                  description: s.country === 'IE' ? `Payment notification filed. Deduction authorisation for ${money(c.deduction, j.currency)} sent to ${s.name}.` : `${money(c.deduction, j.currency)} CIS deduction added to this month's return.`,
                })
                onClose()
              }}
            >
              <Send /> Pay {money(c.payable, j.currency)}
            </Button>
          )}
        </Footer>
        <p className="mt-2 text-right text-[12px] text-muted-foreground">{persona.name}</p>
      </DialogContent>
    </Dialog>
  )
}

// Supplier invoice

const MATCH_TEXT: Record<Invoice['match'], string> = {
  matched: 'Matches the purchase order and the delivery or hire record.',
  price: 'Unit price on 2 lines is higher than the purchase order. Difference of 4%.',
  'no-po': 'No purchase order was raised for this. Ask the site manager to confirm it.',
  offhire: 'Includes an item that was due off hire weeks ago. Query the extra weeks with the supplier.',
}

export function InvoiceDialog({ inv, onClose }: { inv: Invoice | null; onClose: () => void }) {
  const { setFlag } = useDemo()
  if (!inv) return null
  const j = jobById(inv.jobId)
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{inv.supplier}</DialogTitle>
          <DialogDescription>
            {inv.ref}. {j.name}. Due {dateIn(inv.dueIn)}.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-muted px-4 py-2">
          <Line label={inv.description} value={money(inv.amount, j.currency)} />
          <Line label="Purchase order" value={inv.po ?? 'None'} />
        </div>
        <div className={cn('mt-3 rounded-xl px-3.5 py-2.5 text-[13.5px]', inv.match === 'matched' ? 'bg-ok-tint text-ok' : 'bg-warn-tint text-warn')}>{MATCH_TEXT[inv.match]}</div>
        <Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setFlag(`invoice:${inv.id}`, 'queried')
              toast(`Query sent to ${inv.supplier}`, { description: MATCH_TEXT[inv.match] })
              onClose()
            }}
          >
            Query
          </Button>
          <Button
            onClick={() => {
              setFlag(`invoice:${inv.id}`, 'approved')
              toast.success('Invoice approved for payment', { description: `${inv.supplier}, ${money(inv.amount, j.currency)}, in the next payment run.` })
              onClose()
            }}
          >
            <Check /> Approve
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Variation

export function VariationDialog({ v, onClose }: { v: (Variation & { status: string }) | null; onClose: () => void }) {
  const { setFlag, persona } = useDemo()
  const [value, setValue] = useState('')
  if (!v) return null
  const j = jobById(v.jobId)
  const close = () => {
    setValue('')
    onClose()
  }
  const stepTitle = v.status === 'to-price' ? 'Price variation' : v.status === 'priced' ? 'Submit to client' : 'Record client approval'
  return (
    <Dialog open onOpenChange={(o) => !o && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{stepTitle}</DialogTitle>
          <DialogDescription>
            {v.ref} {v.title}. {j.name}. From {v.source.toLowerCase()}.
          </DialogDescription>
        </DialogHeader>
        {v.status === 'to-price' && (
          <Field label={`Price (${j.currency === 'GBP' ? '£' : '€'}), build-up from the subcontractor quotes`}>
            <input className={cn(input, 'tnum text-[18px] font-semibold')} inputMode="numeric" value={value} placeholder={v.value.toLocaleString('en-IE')} onChange={(e) => setValue(e.target.value)} />
          </Field>
        )}
        {v.status === 'priced' && (
          <EmailPreview to="Client PM" from={persona.name} subject={`${j.name}, ${v.ref} ${v.title}`}>
            Please find our price of <b>{money(v.value, j.currency)}</b> for {v.title.toLowerCase()}, as instructed by {v.source.toLowerCase()}. Breakdown attached. Please confirm acceptance so we can proceed.
          </EmailPreview>
        )}
        {v.status === 'submitted' && <p className="text-[14px] leading-relaxed">Mark {money(v.value, j.currency)} as accepted by the client. It moves into approved variations and the job's contract value on the P&L.</p>}
        <Footer>
          <Button
            onClick={() => {
              if (v.status === 'to-price') {
                const n = Number((value || String(v.value)).replace(/[^0-9.]/g, ''))
                setFlag(`varvalue:${v.id}`, String(n))
                setFlag(`var:${v.id}`, 'priced')
                toast.success(`${v.ref} priced at ${money(n, j.currency)}`)
              } else if (v.status === 'priced') {
                setFlag(`var:${v.id}`, 'submitted')
                toast.success(`${v.ref} sent to the client`)
              } else {
                setFlag(`var:${v.id}`, 'approved')
                toast.success(`${v.ref} approved by the client`, { description: `${money(v.value, j.currency)} added to approved variations.` })
              }
              close()
            }}
          >
            {v.status === 'to-price' ? 'Save price' : v.status === 'priced' ? (
              <>
                <Send /> Send to client
              </>
            ) : (
              <>
                <Check /> Client approved
              </>
            )}
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Valuation (payment claim)

export function ValuationDialog({ val, onClose }: { val: (Valuation & { status: string }) | null; onClose: () => void }) {
  const { setFlag, persona } = useDemo()
  if (!val) return null
  const j = jobById(val.jobId)
  const ret = Math.round(val.gross * RETENTION)
  const due = val.gross - ret - val.certifiedLast
  const ie = j.country === 'IE'
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send valuation {val.number}</DialogTitle>
          <DialogDescription>
            {j.name}. Built from the QS P&L and progress on site.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-muted px-4 py-2">
          <Line label="Gross value of work to date" value={money(val.gross, j.currency)} />
          <Line label={`Less retention, ${RETENTION * 100}%`} value={`-${money(ret, j.currency)}`} />
          <Line label="Less previously certified" value={`-${money(val.certifiedLast, j.currency)}`} />
          <Line label="Amount claimed" value={money(due, j.currency)} strong />
        </div>
        {ie && (
          <div className="mt-3 rounded-xl bg-primary-tint px-3.5 py-2.5 text-[13.5px] leading-relaxed text-foreground">
            Sent as a payment claim notice under the Construction Contracts Act 2013. Claim date {fmtDate(NOW)}. Response due by {dateIn(21)}, payment due by {dateIn(30)}.
          </div>
        )}
        <Footer>
          <Button
            onClick={() => {
              setFlag(`val:${val.jobId}`, 'submitted')
              toast.success(`Valuation ${val.number} sent to the ${val.to.toLowerCase()}`, { description: ie ? `Payment due by ${dateIn(30)}. Sent by ${persona.name}.` : `Sent by ${persona.name}.` })
              onClose()
            }}
          >
            <Send /> Send {money(due, j.currency)} claim
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

// Site diary and toolbox talk

export function DiaryDialog({ jobId, open, onClose }: { jobId: string; open: boolean; onClose: () => void }) {
  const { add, persona } = useDemo()
  const [text, setText] = useState('')
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to the daily log</DialogTitle>
          <DialogDescription>Posted to the Procore daily log for {jobById(jobId).name}. Delay words are picked up automatically.</DialogDescription>
        </DialogHeader>
        <textarea rows={4} className={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ceilings crew 5 of 5 in. Zone C grid started." />
        <Footer>
          <Button
            disabled={!text.trim()}
            onClick={() => {
              add('diary', { id: newId('dl'), jobId, author: persona.name, text: text.trim(), at: new Date() })
              toast.success('Posted to the Procore daily log')
              setText('')
              onClose()
            }}
          >
            Post
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

export function ToolboxDialog({ jobId, open, onClose }: { jobId: string; open: boolean; onClose: () => void }) {
  const { add } = useDemo()
  const [topic, setTopic] = useState('Working at height from mobile towers')
  const [n, setN] = useState('18')
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record a toolbox talk</DialogTitle>
          <DialogDescription>{jobById(jobId).name}. Attendance is taken from RealSafe sign-in.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Topic">
            <input className={input} value={topic} onChange={(e) => setTopic(e.target.value)} />
          </Field>
          <Field label="People who attended">
            <input className={input} inputMode="numeric" value={n} onChange={(e) => setN(e.target.value)} />
          </Field>
        </div>
        <Footer>
          <Button
            disabled={!topic.trim() || !Number(n)}
            onClick={() => {
              add('toolbox', { id: newId('tb'), jobId, topic: topic.trim(), attendees: Number(n), at: new Date() })
              toast.success('Toolbox talk recorded', { description: `${n} people signed on.` })
              onClose()
            }}
          >
            Save
          </Button>
        </Footer>
      </DialogContent>
    </Dialog>
  )
}

/** Saves a generated file to the user's computer. */
export function download(filename: string, html: string) {
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
