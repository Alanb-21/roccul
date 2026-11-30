import { CalendarClock, Coins, FileSpreadsheet, Receipt, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { InvoiceDialog, SubPayDialog, ValuationDialog, VariationDialog } from '@/components/app/actions'
import { Fresh, PageHeader, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { dateAgo, dateIn, GBP_TO_EUR, money, relDay, toEur } from '@/data/demo'
import { jobById } from '@/data/jobs'
import { cashflow, completedRetentions, RETENTION, retentionHeldByClients, subPaymentCalc } from '@/data/money'
import { subById } from '@/data/ops'
import { jobName, useOps } from '@/lib/ops'
import { useDemo } from '@/state'
import { List, Row } from './Safety'

function useScope() {
  const { persona } = useDemo()
  return (jobId: string) => persona.role !== 'qs' || !persona.jobs || persona.jobs.includes(jobId)
}

export function ValuationsList() {
  const ops = useOps()
  const inScope = useScope()
  const [dialog, setDialog] = useState<ReactNode>(null)
  return (
    <>
      <List>
        {ops.valList.filter((v) => inScope(v.jobId)).map((v) => {
          const j = jobById(v.jobId)
          const claim = v.gross - Math.round(v.gross * RETENTION) - v.certifiedLast
          return (
            <Row
              key={v.jobId}
              icon={Receipt}
              tone={v.status === 'draft' ? 'warn' : v.status === 'paid' ? 'ok' : 'primary'}
              title={`${j.name}, valuation ${v.number}`}
              meta={
                v.status === 'draft'
                  ? `Ready to send. ${money(claim, j.currency)} to claim on ${money(v.gross, j.currency)} gross.`
                  : v.status === 'submitted'
                    ? `Sent ${v.sentDaysAgo ? dateAgo(v.sentDaysAgo) : 'today'} to the ${v.to.toLowerCase()}. ${j.country === 'IE' ? `Response due by ${dateIn(21 - (v.sentDaysAgo ?? 0))}, payment by ${dateIn(30 - (v.sentDaysAgo ?? 0))}.` : ''}`
                    : v.status === 'certified'
                      ? `Certified, ${money(claim, j.currency)}. Payment expected ${dateIn(30 - (v.sentDaysAgo ?? 0))}.`
                      : `Paid. ${money(v.gross, j.currency)} gross to date.`
              }
              right={
                v.status === 'draft' ? (
                  <Button size="sm" onClick={() => setDialog(<ValuationDialog val={v} onClose={() => setDialog(null)} />)}>
                    Review and send
                  </Button>
                ) : (
                  <Badge variant={v.status === 'paid' ? 'ok' : v.status === 'certified' ? 'primary' : 'neutral'}>{v.status === 'submitted' ? 'With client' : v.status === 'certified' ? 'Certified' : 'Paid'}</Badge>
                )
              }
            />
          )
        })}
      </List>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">Irish valuations go out as payment claim notices under the Construction Contracts Act 2013: response within 21 days of the claim date, payment within 30.</p>
      {dialog}
    </>
  )
}

export function VariationsList() {
  const ops = useOps()
  const inScope = useScope()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const order = ['to-price', 'priced', 'submitted', 'approved']
  const list = ops.varList.filter((v) => inScope(v.jobId)).sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))
  const label = { 'to-price': 'To price', priced: 'Priced', submitted: 'With client', approved: 'Approved' } as const
  return (
    <>
      <List>
        {list.map((v) => {
          const j = jobById(v.jobId)
          return (
            <Row
              key={v.id}
              icon={FileSpreadsheet}
              tone={v.status === 'to-price' ? 'warn' : v.status === 'approved' ? 'ok' : 'primary'}
              title={`${v.ref} ${v.title}`}
              meta={`${j.name}. ${v.source}. ${v.status === 'to-price' ? `Estimate ${money(v.value, j.currency)}` : money(v.value, j.currency)}.`}
              right={
                v.status === 'approved' ? (
                  <Badge variant="ok">Approved</Badge>
                ) : (
                  <>
                    <Badge variant="neutral">{label[v.status]}</Badge>
                    <Button size="sm" variant={v.status === 'to-price' ? 'default' : 'secondary'} onClick={() => setDialog(<VariationDialog v={v} onClose={() => setDialog(null)} />)}>
                      {v.status === 'to-price' ? 'Price' : v.status === 'priced' ? 'Send' : 'Client approved'}
                    </Button>
                  </>
                )
              }
            />
          )
        })}
      </List>
      {dialog}
    </>
  )
}

export function SubPaymentsList() {
  const ops = useOps()
  const { persona } = useDemo()
  const inScope = useScope()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const order = ['to-certify', 'certified', 'paid']
  return (
    <>
      <List>
        {ops.subPayList
          .filter((p) => inScope(p.jobId))
          .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))
          .map((p) => {
            const s = subById(p.subId)
            const j = jobById(p.jobId)
            const c = subPaymentCalc(p, s.taxRate, s.country)
            const canAct = (p.status === 'to-certify' && (persona.role === 'qs' || persona.role === 'director')) || (p.status === 'certified' && (persona.role === 'office' || persona.role === 'director'))
            return (
              <Row
                key={p.id}
                icon={Wallet}
                tone={p.status === 'paid' ? 'ok' : p.status === 'certified' ? 'primary' : 'warn'}
                title={`${s.name}, application ${p.number}`}
                meta={`${j.name}. Net ${money(c.net, j.currency)}, ${s.country === 'IE' ? 'RCT' : 'CIS'} ${s.taxRate}% deduction ${money(c.deduction, j.currency)}, pay ${money(c.payable, j.currency)}.`}
                right={
                  canAct ? (
                    <Button size="sm" onClick={() => setDialog(<SubPayDialog p={p} onClose={() => setDialog(null)} />)}>
                      {p.status === 'to-certify' ? 'Certify' : 'Pay'}
                    </Button>
                  ) : (
                    <Badge variant={p.status === 'paid' ? 'ok' : 'neutral'}>{p.status === 'to-certify' ? 'With the QS' : p.status === 'certified' ? 'Certified, to pay' : 'Paid'}</Badge>
                  )
                }
              />
            )
          })}
      </List>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">
        Irish subcontractors: RCT at the rate Revenue sets (0%, 20% or 35%), with the payment notification filed in ROS before payment. UK: CIS at 0%, 20% or 30% from HMRC verification, monthly return by the 19th.
      </p>
      {dialog}
    </>
  )
}

function InvoicesList() {
  const ops = useOps()
  const [dialog, setDialog] = useState<ReactNode>(null)
  const matchLabel = { matched: 'Matches PO', price: 'Price differs', 'no-po': 'No PO', offhire: 'After off-hire' } as const
  return (
    <>
      <List>
        {ops.invoiceList.map((i) => {
          const j = jobById(i.jobId)
          return (
            <Row
              key={i.id}
              icon={Receipt}
              tone={i.status === 'approved' ? 'ok' : i.status === 'queried' ? 'neutral' : i.match === 'matched' ? 'primary' : 'warn'}
              title={`${i.supplier}, ${money(i.amount, j.currency)}`}
              meta={`${i.ref}. ${j.name}. ${i.description}. Due ${dateIn(i.dueIn)}.`}
              right={
                i.status === 'to-approve' ? (
                  <>
                    <Badge variant={i.match === 'matched' ? 'ok' : 'warn'}>{matchLabel[i.match]}</Badge>
                    <Button size="sm" variant={i.match === 'matched' ? 'default' : 'secondary'} onClick={() => setDialog(<InvoiceDialog inv={i} onClose={() => setDialog(null)} />)}>
                      {i.match === 'matched' ? 'Approve' : 'Check'}
                    </Button>
                  </>
                ) : (
                  <Badge variant={i.status === 'approved' ? 'ok' : 'neutral'}>{i.status === 'approved' ? 'Approved' : 'Queried'}</Badge>
                )
              }
            />
          )
        })}
      </List>
      {dialog}
    </>
  )
}

function Retentions() {
  const held = retentionHeldByClients()
  return (
    <List>
      {held.map((r) => (
        <Row key={r.jobId} icon={Coins} tone="neutral" title={`${jobName(r.jobId)}, ${money(r.held, r.currency)} held`} meta={`${RETENTION * 100}% held by the client. Half due at practical completion, half at the end of the defects period.`} />
      ))}
      {completedRetentions.map((r) => (
        <Row key={r.id} icon={Coins} tone={r.releaseIn <= 30 ? 'warn' : 'neutral'} title={`${r.label}, ${money(r.held, r.currency)}`} meta={`${r.release}. Due ${relDay(r.releaseIn)}, ${dateIn(r.releaseIn)}.`} />
      ))}
    </List>
  )
}

function Cashflow() {
  const data = cashflow()
  return (
    <Card className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[16px] font-semibold">Next six months, in euro</h3>
        <Fresh source="Procore and QS P&Ls" hoursAgo={6 * 24} />
      </div>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#eceef0" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#343639' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#6b7177' }} tickLine={false} axisLine={false} tickFormatter={(v) => `€${Math.round(v / 1000)}k`} width={56} />
            <Tooltip cursor={{ fill: '#f4f5f7' }} formatter={(v) => money(Number(v))} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px -8px rgba(52,54,57,.25)', fontSize: 13 }} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" iconSize={8} />
            <Bar dataKey="in" name="Expected from clients" fill="#0000FE" radius={[6, 6, 0, 0]} />
            <Bar dataKey="out" name="Due to subcontractors and suppliers" fill="#9DA6AB" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-[12px] text-muted-foreground">From the value left to bill on each live job and its programme. UK jobs converted at approximately £1 = €{GBP_TO_EUR.toFixed(2)}.</p>
    </Card>
  )
}

export function Payments() {
  const [params, setParams] = useSearchParams()
  const ops = useOps()
  const tab = params.get('tab') ?? 'invoices'
  const toApprove = ops.invoiceList.filter((i) => i.status === 'to-approve')
  const toPay = ops.subPayList.filter((p) => p.status === 'certified')
  const toPayEur = toPay.reduce((s, p) => {
    const sub = subById(p.subId)
    return s + toEur(subPaymentCalc(p, sub.taxRate, sub.country).payable, jobById(p.jobId).currency)
  }, 0)
  const heldEur = retentionHeldByClients().reduce((s, r) => s + toEur(r.held, r.currency), 0) + completedRetentions.reduce((s, r) => s + toEur(r.held, r.currency), 0)
  return (
    <>
      <PageHeader title="Payments" lede="Supplier invoices matched to purchase orders, subcontractor payments with RCT and CIS worked out, retentions and cashflow." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Receipt} tone="warn" label="Invoices to approve" value={toApprove.length} detail={`${toApprove.filter((i) => i.match !== 'matched').length} need checking`} />
        <StatCard icon={Wallet} tone="primary" label="Subcontractors to pay" value={toPay.length} detail={`${money(toPayEur)} after deductions`} />
        <StatCard icon={Coins} label="Retention held" value={money(heldEur, 'EUR', true)} detail="By clients, live and completed jobs" />
        <StatCard icon={CalendarClock} label="Supplier invoices due" value={money(toApprove.reduce((s, i) => s + toEur(i.amount, jobById(i.jobId).currency), 0))} detail="Awaiting approval" />
      </div>
      <Tabs value={tab} onValueChange={(t) => setParams({ tab: t }, { replace: true })} className="mt-7">
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="subcontractors">Subcontractors</TabsTrigger>
          <TabsTrigger value="retentions">Retentions</TabsTrigger>
          <TabsTrigger value="cashflow">Cashflow</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices">
          <InvoicesList />
        </TabsContent>
        <TabsContent value="subcontractors">
          <SubPaymentsList />
        </TabsContent>
        <TabsContent value="retentions">
          <Retentions />
        </TabsContent>
        <TabsContent value="cashflow">
          <Cashflow />
        </TabsContent>
      </Tabs>
    </>
  )
}
