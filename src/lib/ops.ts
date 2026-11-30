import { holdPoints, ncrs } from '@/data/company'
import { jobById } from '@/data/jobs'
import { invoices, subPayments, valuations, variations, type SubPayStatus, type ValStatus, type VarStatus } from '@/data/money'
import { handoverReceived, incidents, inspections, permits, rams, snags, subcontractors, subById, type RamsStatus } from '@/data/ops'
import { useDemo } from '@/state'

/** Live views of the seed data with every action taken in this session applied. */
export function useOps() {
  const { flags, added } = useDemo()
  const f = (k: string) => flags[k]

  const ramsList = rams.map((r) => ({ ...r, status: (f(`rams:${r.id}`) as RamsStatus) ?? r.status, note: f(`ramsnote:${r.id}`) ?? r.note }))
  const permitList = [...added.permits, ...permits].map((p) => ({ ...p, open: f(`permit:${p.id}`) === 'closed' ? false : p.open }))
  const inspectionList = inspections.map((i) => (f(`insp:${i.id}`) ? { ...i, dueIn: 7, lastDaysAgo: 0, result: f(`insp:${i.id}`) } : { ...i, result: undefined as string | undefined }))
  const incidentList = [...added.incidents, ...incidents].map((x) => ({ ...x, closed: x.closed || f(`incident:${x.id}`) === 'closed' }))
  const snagList = [...added.snags, ...snags].map((s) => ({ ...s, status: (f(`snag:${s.id}`) as typeof s.status) ?? s.status }))
  const handover = (jobId: string) => [...(handoverReceived[jobId] ?? []), ...Object.keys(flags).filter((k) => k.startsWith(`handover:${jobId}:`)).map((k) => k.split(':')[2])]
  const varList = variations.map((v) => ({ ...v, status: (f(`var:${v.id}`) as VarStatus) ?? v.status, value: f(`varvalue:${v.id}`) ? Number(f(`varvalue:${v.id}`)) : v.value }))
  const valList = valuations.map((v) => ({ ...v, status: (f(`val:${v.jobId}`) as ValStatus) ?? v.status, sentDaysAgo: f(`val:${v.jobId}`) ? 0 : v.sentDaysAgo }))
  const subPayList = subPayments.map((p) => ({ ...p, status: (f(`subpay:${p.id}`) as SubPayStatus) ?? p.status }))
  const invoiceList = invoices.map((i) => ({ ...i, status: (f(`invoice:${i.id}`) as 'approved' | 'queried' | undefined) ?? ('to-approve' as const) }))
  const holdList = holdPoints.map((h) => ({ ...h, signed: h.signed || f(`hold:${h.id}`) === 'signed' }))
  const ncrList = ncrs.map((n) => ({ ...n, closed: n.closed || f(`ncr:${n.id}`) === 'closed' }))
  const requested = (key: string) => f(`req:${key}`) === 'sent'
  return { ramsList, permitList, inspectionList, incidentList, snagList, handover, varList, valList, subPayList, invoiceList, holdList, ncrList, requested, flags }
}

export const subName = (id: string) => (id === 'roccul' ? 'Roccul' : subById(id).name)
export const jobName = (id: string) => jobById(id).name

/** Compliance problems across all subcontractors. */
export function subIssues() {
  return subcontractors.flatMap((s) =>
    s.docs
      .filter((d) => d.expiresIn !== null && d.expiresIn <= 30)
      .map((d) => ({ sub: s, doc: d, expired: (d.expiresIn ?? 0) < 0 })),
  )
}
