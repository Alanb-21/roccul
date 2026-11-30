import { jobById, jobs } from './jobs'

/** Contract forms Roccul works under, as listed on its project pages. */
export const contractForm: Record<string, string> = {
  ifsc: 'RIAI Blue Form',
  sandyford: 'RIAI Blue Form',
  gcd: 'RIAI Blue Form',
  cherrywood: 'RIAI Blue Form',
  ballsbridge: 'Letter of intent',
  manchester: 'JCT Design and Build 2016',
  leeds: 'JCT Design and Build 2016',
}

/** Floor areas in sq ft, the unit Roccul uses. */
export const sqft: Record<string, number> = {
  ifsc: 28000,
  sandyford: 19500,
  gcd: 42000,
  cherrywood: 14500,
  ballsbridge: 6200,
  manchester: 29000,
  leeds: 13500,
}

// Valuations: monthly payment applications to the client

export type ValStatus = 'draft' | 'submitted' | 'certified' | 'paid'

export interface Valuation {
  jobId: string
  number: number
  /** Gross value to date, before retention. */
  gross: number
  certifiedLast: number
  status: ValStatus
  /** Days since the application was sent (submitted or later). */
  sentDaysAgo?: number
  to: string
}

const progressValue = (id: string, extra = 0) => {
  const j = jobById(id)
  return Math.round(((j.costToDate / j.forecastFinalCost) * (j.contractValue + j.approvedVariations) + extra) / 1000) * 1000
}

export const valuations: Valuation[] = [
  { jobId: 'ifsc', number: 5, gross: progressValue('ifsc'), certifiedLast: 1_301_000, status: 'draft', to: 'Client PM' },
  { jobId: 'sandyford', number: 4, gross: progressValue('sandyford'), certifiedLast: 1_098_000, status: 'submitted', sentDaysAgo: 6, to: 'Client QS' },
  { jobId: 'gcd', number: 3, gross: progressValue('gcd'), certifiedLast: 1_212_000, status: 'submitted', sentDaysAgo: 12, to: 'Client QS' },
  { jobId: 'cherrywood', number: 2, gross: progressValue('cherrywood'), certifiedLast: 188_000, status: 'draft', to: 'Client PM' },
  { jobId: 'ballsbridge', number: 1, gross: progressValue('ballsbridge'), certifiedLast: 0, status: 'draft', to: 'Client PM' },
  { jobId: 'manchester', number: 4, gross: progressValue('manchester'), certifiedLast: 1_544_000, status: 'certified', sentDaysAgo: 19, to: 'Employer agent' },
  { jobId: 'leeds', number: 4, gross: progressValue('leeds'), certifiedLast: 846_000, status: 'paid', sentDaysAgo: 33, to: 'Employer agent' },
]

export const RETENTION = 0.05

// Variations

export type VarStatus = 'to-price' | 'priced' | 'submitted' | 'approved'

export interface Variation {
  id: string
  jobId: string
  ref: string
  title: string
  source: string
  value: number
  status: VarStatus
  daysAgo: number
}

const v = (jobId: string, n: number, title: string, source: string, value: number, status: VarStatus, daysAgo: number): Variation => ({
  id: `${jobId}-v${n}`,
  jobId,
  ref: `VO-${String(n).padStart(3, '0')}`,
  title,
  source,
  value,
  status,
  daysAgo,
})

export const variations: Variation[] = [
  v('ifsc', 1, 'Comms room additional cooling', 'Architect instruction 007', 41_000, 'approved', 44),
  v('ifsc', 2, 'Additional data points, level 2', 'Client email', 18_000, 'approved', 30),
  v('ifsc', 3, 'Glass manifestation design change', 'Architect instruction 011', 27_000, 'approved', 21),
  v('ifsc', 4, 'Ceiling bulkhead changes, zone C', 'RFI-022 response pending', 9_400, 'to-price', 3),
  v('ifsc', 5, 'Additional floor boxes, level 3', 'Architect instruction 014', 6_200, 'submitted', 8),
  v('sandyford', 1, 'Signage and AV preparation', 'Client instruction', 22_000, 'approved', 40),
  v('sandyford', 2, 'Tea point worktop upgrade', 'Client choice', 20_000, 'approved', 25),
  v('sandyford', 3, 'Two signage changes from the client walk round', 'Client walk round', 3_100, 'priced', 6),
  v('gcd', 1, 'Additional meeting rooms, level 4', 'Architect instruction 003', 64_000, 'approved', 35),
  v('gcd', 2, 'Upgrade to acoustic ceiling rafts, level 5', 'Architect instruction 005', 54_000, 'approved', 20),
  v('gcd', 3, 'Raised floor height change at the lift lobby', 'RFI-014', 12_500, 'to-price', 2),
  v('cherrywood', 1, 'Extra sprinkler heads to new meeting rooms', 'Architect instruction 002', 24_000, 'approved', 12),
  v('ballsbridge', 1, 'Removal of the existing raised floor, ground floor', 'Site survey', 7_800, 'priced', 3),
  v('manchester', 1, 'Additional power to the level 6 collaboration zone', 'Architect instruction 011', 38_000, 'approved', 28),
  v('manchester', 2, 'Kitchen worktop upgrade, level 7', 'Client choice', 26_000, 'approved', 20),
  v('manchester', 3, 'Extra fire stopping to level 7 riser walls', 'Building control visit', 18_400, 'to-price', 5),
  v('manchester', 4, 'Glazed meeting room added, level 8 east', 'Client instruction on site', 41_900, 'submitted', 7),
  v('leeds', 1, 'Shower block refurbishment, ground floor', 'Architect instruction 006', 18_000, 'approved', 27),
  v('leeds', 2, 'Additional bike store lighting', 'Employer agent email', 3_000, 'priced', 4),
]

// Subcontractor payment applications

export type SubPayStatus = 'to-certify' | 'certified' | 'paid'

export interface SubPayment {
  id: string
  subId: string
  jobId: string
  number: number
  /** Gross value of work to date claimed by the subcontractor. */
  gross: number
  previous: number
  /** Share of the payment that is labour, for CIS (UK). */
  labourShare: number
  status: SubPayStatus
}

export const subPayments: SubPayment[] = [
  { id: 'sp1', subId: 'apex', jobId: 'ifsc', number: 4, gross: 132_000, previous: 104_500, labourShare: 1, status: 'to-certify' },
  { id: 'sp2', subId: 'kilbride', jobId: 'ifsc', number: 5, gross: 486_000, previous: 412_300, labourShare: 1, status: 'certified' },
  { id: 'sp3', subId: 'drywall', jobId: 'gcd', number: 3, gross: 298_000, previous: 221_900, labourShare: 1, status: 'to-certify' },
  { id: 'sp4', subId: 'murphy', jobId: 'sandyford', number: 2, gross: 96_000, previous: 52_250, labourShare: 1, status: 'certified' },
  { id: 'sp5', subId: 'eastside', jobId: 'ballsbridge', number: 1, gross: 21_500, previous: 0, labourShare: 1, status: 'certified' },
  { id: 'sp6', subId: 'northern', jobId: 'manchester', number: 5, gross: 341_000, previous: 289_750, labourShare: 0.6, status: 'to-certify' },
  { id: 'sp7', subId: 'pennine', jobId: 'manchester', number: 4, gross: 168_000, previous: 133_000, labourShare: 0.55, status: 'certified' },
  { id: 'sp8', subId: 'irwell', jobId: 'leeds', number: 4, gross: 112_000, previous: 95_000, labourShare: 0.5, status: 'paid' },
]

export function subPaymentCalc(p: SubPayment, taxRate: number, country: 'IE' | 'UK') {
  const net = p.gross * (1 - RETENTION) - p.previous
  const taxable = country === 'IE' ? net : net * p.labourShare
  const deduction = Math.round(taxable * (taxRate / 100))
  return { net: Math.round(net), deduction, payable: Math.round(net - deduction) }
}

// Supplier invoices

export type InvoiceMatch = 'matched' | 'price' | 'no-po' | 'offhire'

export interface Invoice {
  id: string
  supplier: string
  jobId: string
  ref: string
  description: string
  amount: number
  po?: string
  match: InvoiceMatch
  dueIn: number
}

export const invoices: Invoice[] = [
  { id: 'iv1', supplier: 'HSS Hire', jobId: 'ifsc', ref: 'HSS-INV-88213', description: 'Monthly hire statement, November', amount: 2_184, po: 'PO-1182', match: 'matched', dueIn: 12 },
  { id: 'iv2', supplier: 'HSS Hire', jobId: 'gcd', ref: 'HSS-INV-88241', description: 'Monthly hire statement, November. Includes 110V extension lead, 4 weeks', amount: 412, po: 'PO-1133', match: 'offhire', dueIn: 12 },
  { id: 'iv3', supplier: 'Speedy Hire', jobId: 'manchester', ref: 'SPD-77120', description: 'Scissor lift and podium steps, November', amount: 1_412, po: 'PO-UK-0412', match: 'matched', dueIn: 9 },
  { id: 'iv4', supplier: 'Dublin Drylining Supplies', jobId: 'gcd', ref: 'DDS-20451', description: 'Plasterboard and metal stud, delivery 22 Nov', amount: 18_460, po: 'PO-1201', match: 'price', dueIn: 20 },
  { id: 'iv5', supplier: 'City Skips', jobId: 'ballsbridge', ref: 'CSK-3310', description: 'Two 12 yard skips, strip-out waste', amount: 980, match: 'no-po', dueIn: 25 },
  { id: 'iv6', supplier: 'Northside Electrical Wholesale', jobId: 'cherrywood', ref: 'NEW-11872', description: 'Containment and cable, first fix', amount: 7_340, po: 'PO-1215', match: 'matched', dueIn: 18 },
  { id: 'iv7', supplier: 'Liffey Plant Hire', jobId: 'gcd', ref: 'LPH-INV-2290', description: 'Welfare cabin and scissor lifts, November', amount: 2_140, po: 'PO-1134', match: 'matched', dueIn: 14 },
]

// Retentions

export interface RetentionLine {
  id: string
  label: string
  jobId?: string
  held: number
  currency: 'EUR' | 'GBP'
  /** What releases it and when. */
  release: string
  releaseIn: number
}

export function retentionHeldByClients() {
  return valuations.map((v) => {
    const j = jobById(v.jobId)
    return { jobId: v.jobId, held: Math.round(v.gross * RETENTION), currency: j.currency }
  })
}

export const completedRetentions: RetentionLine[] = [
  { id: 'rt1', label: 'Citywest office Cat B, completed last December', held: 18_400, currency: 'EUR', release: 'Second half at end of 12 month defects period', releaseIn: 14 },
  { id: 'rt2', label: 'Cork office Cat A, completed in March', held: 31_200, currency: 'EUR', release: 'Second half at end of 12 month defects period', releaseIn: 104 },
  { id: 'rt3', label: 'Manchester office Cat A, completed in June', held: 22_600, currency: 'GBP', release: 'Second half at end of 12 month defects period', releaseIn: 196 },
]

// Cashflow, next six months, in euro

export function cashflow() {
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() + i)
    return d.toLocaleDateString('en-IE', { month: 'short' })
  })
  const remaining = jobs.reduce((s, j) => s + (j.contractValue + j.approvedVariations - j.costToDate * 1.08) * (j.currency === 'GBP' ? 1.16 : 1), 0)
  const shape = [0.24, 0.22, 0.19, 0.15, 0.11, 0.09]
  return months.map((m, i) => ({ month: m, in: Math.round((remaining * shape[i]) / 1000) * 1000, out: Math.round((remaining * shape[i] * 0.9) / 1000) * 1000 }))
}
