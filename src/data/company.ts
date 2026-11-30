/** Company-wide records: certification, insurance, tenders, quality and environment. */

export interface CompanyCert {
  id: string
  name: string
  detail: string
  holder: string
  /** Days until the next audit or renewal. */
  nextIn: number
  nextLabel: string
}

/** Accreditations as listed on roccul.com: ISO 9001, ISO 14001 and ISO 45001, certified by NSAI. */
export const accreditations: CompanyCert[] = [
  { id: 'iso9001', name: 'ISO 9001:2015', detail: 'Quality management, certified by NSAI', holder: 'Roccul Limited', nextIn: 47, nextLabel: 'NSAI surveillance audit' },
  { id: 'iso14001', name: 'ISO 14001:2015', detail: 'Environmental management, certified by NSAI', holder: 'Roccul Limited', nextIn: 47, nextLabel: 'NSAI surveillance audit' },
  { id: 'iso45001', name: 'ISO 45001', detail: 'Occupational health and safety, certified by NSAI', holder: 'Roccul Limited', nextIn: 47, nextLabel: 'NSAI surveillance audit' },
]

export const insurances: CompanyCert[] = [
  { id: 'el', name: 'Employers liability', detail: 'Roccul Limited and Roccul UK Limited', holder: 'Broker renewal', nextIn: 63, nextLabel: 'Renewal' },
  { id: 'pl', name: 'Public liability', detail: 'Roccul Limited and Roccul UK Limited', holder: 'Broker renewal', nextIn: 63, nextLabel: 'Renewal' },
  { id: 'car', name: 'Contractors all risks', detail: 'Covers works in progress on all sites', holder: 'Broker renewal', nextIn: 63, nextLabel: 'Renewal' },
  { id: 'pi', name: 'Professional indemnity', detail: 'Design and build and M&E design', holder: 'Broker renewal', nextIn: 152, nextLabel: 'Renewal' },
  { id: 'tcc', name: 'Tax clearance, Roccul Limited', detail: 'Revenue eTax clearance, shared with clients on request', holder: 'Revenue', nextIn: 210, nextLabel: 'Expiry' },
]

// Tenders. Sectors and work types follow roccul.com: Office, Industrial, Education, Hospitality, Retail, plus construction works.

export type TenderStage = 'Enquiry' | 'Pricing' | 'Submitted' | 'Won'

export interface Tender {
  id: string
  title: string
  sector: 'Office' | 'Industrial' | 'Education' | 'Hospitality' | 'Retail'
  location: string
  sqft?: number
  value: number
  currency: 'EUR' | 'GBP'
  stage: TenderStage
  /** Days until the tender is due (Enquiry, Pricing) or the decision is expected (Submitted). Start date for Won. */
  dueIn: number
  lead: string
  form: string
  note: string
}

export const tenders: Tender[] = [
  { id: 't1', title: 'Tech company HQ, Cat B over 3 floors', sector: 'Office', location: 'Dublin 2', sqft: 42000, value: 3_900_000, currency: 'EUR', stage: 'Pricing', dueIn: 9, lead: 'Aoife', form: 'RIAI Blue Form', note: 'Subcontract packages out to 4 M&E and 3 drylining subcontractors. 9 of 14 returned.' },
  { id: 't2', title: 'Airport concession units, 3 units in a live terminal', sector: 'Hospitality', location: 'Dublin Airport', sqft: 7800, value: 1_100_000, currency: 'EUR', stage: 'Pricing', dueIn: 4, lead: 'Mark', form: 'RIAI Blue Form', note: 'Night working and airside access passes priced. Logistics plan to attach.' },
  { id: 't3', title: 'Secondary school roof replacement, school stays open', sector: 'Education', location: 'Dublin 14', value: 850_000, currency: 'EUR', stage: 'Submitted', dueIn: 14, lead: 'Mark', form: 'RIAI Blue Form', note: 'Submitted with a phasing and traffic management plan for term time.' },
  { id: 't4', title: 'Clean room blending suites in an existing warehouse', sector: 'Industrial', location: 'Dublin 22', sqft: 60000, value: 2_600_000, currency: 'EUR', stage: 'Enquiry', dueIn: 21, lead: 'Aoife', form: 'RIAI Yellow Form', note: 'Site visit booked. M&E design and build element to confirm.' },
  { id: 't5', title: 'Grade A office, Cat A on 2 floors', sector: 'Office', location: 'Cork', sqft: 34000, value: 2_200_000, currency: 'EUR', stage: 'Submitted', dueIn: 6, lead: 'Aoife', form: 'Design and build', note: 'Clarifications answered. Interview offered for next week.' },
  { id: 't6', title: 'Jeweller flagship refit, phased while trading', sector: 'Retail', location: 'Dublin 2', sqft: 5200, value: 950_000, currency: 'EUR', stage: 'Won', dueIn: 21, lead: 'Mark', form: 'RIAI Blue Form', note: 'Letter of intent received. Three phases so the shop stays open.' },
  { id: 't7', title: 'Office Cat B in an occupied building', sector: 'Office', location: 'London', sqft: 13000, value: 1_400_000, currency: 'GBP', stage: 'Pricing', dueIn: 12, lead: 'Tom', form: 'JCT Design and Build 2016', note: 'Out of hours noisy works. Landlord approvals needed for the riser works.' },
  { id: 't8', title: 'Office Cat A on 5 floors, BREEAM Excellent target', sector: 'Office', location: 'Newcastle', sqft: 35000, value: 3_100_000, currency: 'GBP', stage: 'Submitted', dueIn: 10, lead: 'Tom', form: 'JCT Design and Build 2016', note: 'Includes roof PV and an EPC upgrade. Energy model attached.' },
  { id: 't9', title: 'Protected Georgian buildings, full refurbishment', sector: 'Office', location: 'Dublin 2', sqft: 18000, value: 2_000_000, currency: 'EUR', stage: 'Enquiry', dueIn: 28, lead: 'Mark', form: 'RIAI Blue Form', note: 'Conservation architect appointed. Asbestos survey requested.' },
]

export const tenderOdds: Record<TenderStage, number> = { Enquiry: 0.15, Pricing: 0.3, Submitted: 0.4, Won: 1 }

// Quality: hold points from inspection and test plans, and non-conformance reports

export interface HoldPoint {
  id: string
  jobId: string
  name: string
  trade: string
  /** Days until the inspection is needed. */
  dueIn: number
  signed: boolean
}

export const holdPoints: HoldPoint[] = [
  { id: 'hp1', jobId: 'ifsc', name: 'Ceiling void close-up, zone B', trade: 'Ceilings and M&E', dueIn: -2, signed: true },
  { id: 'hp2', jobId: 'ifsc', name: 'Ceiling void close-up, zone C', trade: 'Ceilings and M&E', dueIn: 4, signed: false },
  { id: 'hp3', jobId: 'gcd', name: 'Fire stopping inspection before boarding, level 4', trade: 'Fire stopping', dueIn: 1, signed: false },
  { id: 'hp4', jobId: 'gcd', name: 'Partition setting out, level 5', trade: 'Drylining', dueIn: 0, signed: false },
  { id: 'hp5', jobId: 'sandyford', name: 'Tea point joinery before handover to client', trade: 'Joinery', dueIn: 3, signed: false },
  { id: 'hp6', jobId: 'manchester', name: 'Riser fire stopping, level 7', trade: 'Fire stopping', dueIn: 2, signed: false },
]

export interface Ncr {
  id: string
  jobId: string
  ref: string
  issue: string
  raisedDaysAgo: number
  owner: string
  closed: boolean
}

export const ncrs: Ncr[] = [
  { id: 'nc1', jobId: 'gcd', ref: 'NCR-007', issue: 'Two riser penetrations fire stopped with the wrong product. Remove and redo with the specified collar.', raisedDaysAgo: 3, owner: 'Brennan Fire Protection', closed: false },
  { id: 'nc2', jobId: 'ifsc', ref: 'NCR-005', issue: 'Partition head deflection track missing on one run, level 3.', raisedDaysAgo: 10, owner: 'Drywall Dynamics', closed: true },
  { id: 'nc3', jobId: 'leeds', ref: 'NCR-002', issue: 'Reception desk built to an old revision of drawing A-050.', raisedDaysAgo: 2, owner: 'Tyne Joinery', closed: false },
]

// Environment: waste and BREEAM evidence

export interface WasteLine {
  jobId: string
  tonnes: number
  diverted: number
}

export const waste: WasteLine[] = [
  { jobId: 'ifsc', tonnes: 46, diverted: 0.91 },
  { jobId: 'sandyford', tonnes: 31, diverted: 0.88 },
  { jobId: 'gcd', tonnes: 58, diverted: 0.93 },
  { jobId: 'cherrywood', tonnes: 9, diverted: 0.86 },
  { jobId: 'ballsbridge', tonnes: 22, diverted: 0.79 },
  { jobId: 'manchester', tonnes: 52, diverted: 0.9 },
  { jobId: 'leeds', tonnes: 27, diverted: 0.87 },
]

export interface BreeamItem {
  id: string
  name: string
  done: boolean
}

/** Grand Canal Dock is targeting BREEAM Excellent, so evidence is collected as the job runs. */
export const breeamGcd: BreeamItem[] = [
  { id: 'b1', name: 'Site waste management plan and monthly waste returns', done: true },
  { id: 'b2', name: 'FSC or PEFC certificates for all timber delivered', done: true },
  { id: 'b3', name: 'Monthly site energy and water readings', done: true },
  { id: 'b4', name: 'Travel plan for site operatives', done: false },
  { id: 'b5', name: 'Sub-metering commissioning records', done: false },
  { id: 'b6', name: 'Low VOC product data sheets for paints and adhesives', done: false },
]
