/**
 * Day-to-day operations data: subcontractor compliance, safety, site, handover and documents.
 * Day offsets are relative to today: negative = days ago, positive = days from now.
 */

export type DocState = 'valid' | 'expiring' | 'expired' | 'missing'

export interface SubDoc {
  name: string
  /** Days until expiry. Negative means it has expired. */
  expiresIn: number | null
}

export interface Subcontractor {
  id: string
  name: string
  trade: string
  country: 'IE' | 'UK'
  jobs: string[]
  contact: string
  operatives: number
  /** Operatives with an in-date Safe Pass (IE) or CSCS card (UK). */
  carded: number
  /** RCT rate set by Revenue (IE) or CIS status (UK). */
  taxRate: number
  docs: SubDoc[]
}

const d = (name: string, expiresIn: number | null): SubDoc => ({ name, expiresIn })
const ie = (el: number, pl: number, tc: number) => [d('Employers liability insurance', el), d('Public liability insurance', pl), d('Tax clearance', tc)]
const uk = (el: number, pl: number) => [d('Employers liability insurance', el), d('Public liability insurance', pl), d('CIS verification', null)]

export const subcontractors: Subcontractor[] = [
  { id: 'apex', name: 'Apex Ceilings', trade: 'Ceilings', country: 'IE', jobs: ['ifsc'], contact: 'Declan', operatives: 5, carded: 5, taxRate: 20, docs: ie(6, 140, 210) },
  { id: 'kilbride', name: 'Kilbride M&E', trade: 'Mechanical and electrical', country: 'IE', jobs: ['ifsc', 'sandyford', 'gcd', 'cherrywood', 'ballsbridge'], contact: 'Fergal', operatives: 59, carded: 58, taxRate: 0, docs: ie(220, 220, 180) },
  { id: 'drywall', name: 'Drywall Dynamics', trade: 'Drylining', country: 'IE', jobs: ['ifsc', 'sandyford', 'gcd', 'cherrywood'], contact: 'Paul', operatives: 29, carded: 29, taxRate: 20, docs: ie(95, 95, 61) },
  { id: 'securedata', name: 'Secure Data Cabling', trade: 'Data', country: 'IE', jobs: ['ifsc'], contact: 'Niamh', operatives: 4, carded: 4, taxRate: 0, docs: ie(300, 300, 240) },
  { id: 'liffeyglazing', name: 'Liffey Glazing', trade: 'Glazing', country: 'IE', jobs: ['ifsc'], contact: 'Barry', operatives: 3, carded: 3, taxRate: 20, docs: ie(12, 160, 90) },
  { id: 'brennan', name: 'Brennan Fire Protection', trade: 'Fire stopping and sprinklers', country: 'IE', jobs: ['ifsc', 'gcd', 'cherrywood'], contact: 'Shane', operatives: 10, carded: 10, taxRate: 0, docs: ie(170, 170, 200) },
  { id: 'murphy', name: 'Murphy Joinery', trade: 'Joinery', country: 'IE', jobs: ['sandyford'], contact: 'Conor', operatives: 5, carded: 4, taxRate: 20, docs: ie(130, 130, -3) },
  { id: 'floorline', name: 'Floorline Contracts', trade: 'Flooring', country: 'IE', jobs: ['sandyford'], contact: 'Gavin', operatives: 4, carded: 4, taxRate: 20, docs: ie(75, 75, 120) },
  { id: 'raisedfloors', name: 'Dublin Raised Floors', trade: 'Raised access floor', country: 'IE', jobs: ['gcd'], contact: 'Alan', operatives: 6, carded: 6, taxRate: 0, docs: ie(250, 250, 300) },
  { id: 'eastside', name: 'Eastside Demolition', trade: 'Strip-out', country: 'IE', jobs: ['ballsbridge'], contact: 'Keith', operatives: 6, carded: 5, taxRate: 35, docs: ie(40, 40, 18) },
  { id: 'northern', name: 'Northern Partitions', trade: 'Drylining', country: 'UK', jobs: ['manchester'], contact: 'Lee', operatives: 10, carded: 10, taxRate: 20, docs: uk(160, 160) },
  { id: 'pennine', name: 'Pennine Ceilings', trade: 'Ceilings', country: 'UK', jobs: ['manchester'], contact: 'Craig', operatives: 7, carded: 7, taxRate: 20, docs: uk(90, 90) },
  { id: 'irwell', name: 'Irwell Electrical', trade: 'Electrical', country: 'UK', jobs: ['manchester', 'leeds'], contact: 'Dean', operatives: 13, carded: 13, taxRate: 0, docs: uk(210, 210) },
  { id: 'bridgewater', name: 'Bridgewater Mechanical', trade: 'Mechanical', country: 'UK', jobs: ['manchester'], contact: 'Stuart', operatives: 6, carded: 6, taxRate: 0, docs: uk(110, 110) },
  { id: 'northwest', name: 'Northwest Fire Stopping', trade: 'Fire stopping', country: 'UK', jobs: ['manchester'], contact: 'Ryan', operatives: 3, carded: 3, taxRate: 20, docs: uk(80, -2) },
  { id: 'tynejoinery', name: 'Tyne Joinery', trade: 'Joinery', country: 'UK', jobs: ['leeds'], contact: 'Mark', operatives: 5, carded: 5, taxRate: 20, docs: uk(140, 140) },
  { id: 'northumbria', name: 'Northumbria Decorators', trade: 'Decoration', country: 'UK', jobs: ['leeds'], contact: 'Gary', operatives: 6, carded: 6, taxRate: 30, docs: uk(25, 25) },
  { id: 'floorcraft', name: 'Floorcraft North', trade: 'Flooring', country: 'UK', jobs: ['leeds'], contact: 'Jason', operatives: 3, carded: 3, taxRate: 20, docs: uk(190, 190) },
]

export const subById = (id: string) => subcontractors.find((s) => s.id === id)!

export function docState(doc: SubDoc): DocState {
  if (doc.expiresIn === null) return 'valid'
  if (doc.expiresIn < 0) return 'expired'
  if (doc.expiresIn <= 30) return 'expiring'
  return 'valid'
}

/** A subcontractor is blocked from site sign-in while insurance has lapsed. */
export const isBlocked = (s: Subcontractor) => s.docs.some((x) => x.name.includes('insurance') && docState(x) === 'expired')

// RAMS

export type RamsStatus = 'review' | 'approved' | 'returned'

export interface Rams {
  id: string
  jobId: string
  title: string
  subId: string | 'roccul'
  rev: number
  submittedDaysAgo: number
  status: RamsStatus
  note?: string
}

export const RAMS_CHECKS = [
  'Scope and sequence of work match the programme and drawings',
  'Hazards listed with a control for each one',
  'Access equipment named, with operator tickets (IPAF or PASMA) listed',
  'Permits needed are identified (hot works, isolation, work at height)',
  'PPE stated for each task',
  'Emergency, first aid and rescue arrangements for this site',
  'Operatives named, briefed and signed onto the method statement',
]

export const rams: Rams[] = [
  { id: 'rm1', jobId: 'ifsc', title: 'Ceiling grid and tile installation, zone C', subId: 'apex', rev: 2, submittedDaysAgo: 1, status: 'review' },
  { id: 'rm2', jobId: 'ifsc', title: 'Glazed partition installation, level 3', subId: 'liffeyglazing', rev: 1, submittedDaysAgo: 2, status: 'review' },
  { id: 'rm3', jobId: 'ifsc', title: 'Second fix electrical, levels 2 and 3', subId: 'kilbride', rev: 3, submittedDaysAgo: 19, status: 'approved' },
  { id: 'rm4', jobId: 'ifsc', title: 'Working at height from mobile towers', subId: 'roccul', rev: 4, submittedDaysAgo: 60, status: 'approved' },
  { id: 'rm5', jobId: 'gcd', title: 'Raised access floor installation, levels 4 and 5', subId: 'raisedfloors', rev: 1, submittedDaysAgo: 9, status: 'approved' },
  { id: 'rm6', jobId: 'gcd', title: 'Fire stopping to risers and service penetrations', subId: 'brennan', rev: 2, submittedDaysAgo: 4, status: 'review' },
  { id: 'rm7', jobId: 'cherrywood', title: 'Sprinkler pipework alterations, level 3', subId: 'brennan', rev: 1, submittedDaysAgo: 3, status: 'review' },
  { id: 'rm8', jobId: 'ballsbridge', title: 'Soft strip and removal of ceilings and partitions', subId: 'eastside', rev: 2, submittedDaysAgo: 8, status: 'approved' },
  { id: 'rm9', jobId: 'sandyford', title: 'Tea point and reception joinery installation', subId: 'murphy', rev: 1, submittedDaysAgo: 5, status: 'approved' },
  { id: 'rm10', jobId: 'manchester', title: 'Fire stopping to level 7 riser walls', subId: 'northwest', rev: 1, submittedDaysAgo: 6, status: 'returned', note: 'Product data sheets missing for the intumescent collars. Resubmit with the manufacturer details.' },
  { id: 'rm11', jobId: 'manchester', title: 'Ceiling installation, levels 6 to 8', subId: 'pennine', rev: 2, submittedDaysAgo: 30, status: 'approved' },
  { id: 'rm12', jobId: 'leeds', title: 'Reception desk rework and fitting', subId: 'tynejoinery', rev: 1, submittedDaysAgo: 2, status: 'review' },
]

// Permits to work

export type PermitType = 'Hot works' | 'Electrical isolation' | 'Work at height' | 'Roof access' | 'Ceiling void access'

export interface Permit {
  id: string
  jobId: string
  type: PermitType
  location: string
  holder: string
  /** Hours since issue. */
  issuedHoursAgo: number
  validUntil: string
  open: boolean
  conditions: string
}

export const permits: Permit[] = [
  { id: 'pt1', jobId: 'ifsc', type: 'Hot works', location: 'Level 3, riser 2', holder: 'Kilbride M&E', issuedHoursAgo: 2, validUntil: '16:00 today', open: true, conditions: 'Fire watch for 60 minutes after work stops. Extinguisher at the work point.' },
  { id: 'pt2', jobId: 'ifsc', type: 'Electrical isolation', location: 'Level 3, DB-3B', holder: 'Kilbride M&E', issuedHoursAgo: 3, validUntil: '17:00 today', open: true, conditions: 'Locked off and tagged. Key held by the authorised person.' },
  { id: 'pt3', jobId: 'ifsc', type: 'Ceiling void access', location: 'Level 2, zone C', holder: 'Apex Ceilings', issuedHoursAgo: 26, validUntil: '17:00 yesterday', open: true, conditions: 'Void checked for services before work. Spotter on the floor below.' },
  { id: 'pt4', jobId: 'gcd', type: 'Work at height', location: 'Level 5, atrium edge', holder: 'Drywall Dynamics', issuedHoursAgo: 4, validUntil: '17:30 today', open: true, conditions: 'Edge protection in place. Harness with fixed anchor.' },
  { id: 'pt5', jobId: 'manchester', type: 'Hot works', location: 'Level 7, riser', holder: 'Bridgewater Mechanical', issuedHoursAgo: 1, validUntil: '15:00 today', open: true, conditions: 'Fire watch for 60 minutes after work stops. Detectors isolated in zone 7 only.' },
  { id: 'pt6', jobId: 'sandyford', type: 'Roof access', location: 'Main roof, plant area', holder: 'Kilbride M&E', issuedHoursAgo: 5, validUntil: '16:30 today', open: true, conditions: 'Access by the internal hatch only. Two people at all times.' },
]

// Inspections

export interface Inspection {
  id: string
  jobId: string
  name: string
  form?: string
  frequency: string
  /** Days until due. Negative means overdue. */
  dueIn: number
  lastDaysAgo: number
  by: string
}

export const INSPECTION_CHECKS: Record<string, string[]> = {
  scaffold: ['Base plates and sole boards sound', 'Ties and bracing in place', 'Guard rails and toe boards fitted', 'Boards secure, no gaps or trips', 'Safe access ladder secured', 'Tag updated'],
  tower: ['Outriggers and stabilisers fitted', 'Castors locked', 'Guard rails at the working platform', 'Built to the manufacturer guide', 'Tag updated'],
  site: ['Welfare clean and stocked', 'Fire exits and routes clear', 'Housekeeping and waste', 'First aid kit stocked', 'Electrical leads 110V and in date', 'PPE being worn', 'Signage and site rules displayed'],
  extinguishers: ['All extinguishers in place', 'Pins and seals intact', 'Gauges in the green', 'Service labels in date'],
}

export const inspections: (Inspection & { checks: keyof typeof INSPECTION_CHECKS })[] = [
  { id: 'in1', jobId: 'ifsc', name: 'Weekly site safety inspection', frequency: 'Every Friday', dueIn: 0, lastDaysAgo: 7, by: 'Kevin', checks: 'site' },
  { id: 'in2', jobId: 'ifsc', name: 'Mobile tower inspection, level 2', frequency: 'Before use and every 7 days', dueIn: -1, lastDaysAgo: 8, by: 'Kevin', checks: 'tower' },
  { id: 'in3', jobId: 'gcd', name: 'Scaffold inspection, atrium', form: 'GA3', frequency: 'Every 7 days', dueIn: 2, lastDaysAgo: 5, by: 'Sinead', checks: 'scaffold' },
  { id: 'in4', jobId: 'gcd', name: 'Weekly site safety inspection', frequency: 'Every Friday', dueIn: 0, lastDaysAgo: 7, by: 'Sinead', checks: 'site' },
  { id: 'in5', jobId: 'sandyford', name: 'Fire extinguisher check', frequency: 'Monthly', dueIn: -3, lastDaysAgo: 33, by: 'Niall', checks: 'extinguishers' },
  { id: 'in6', jobId: 'manchester', name: 'Weekly site safety inspection', frequency: 'Every Friday', dueIn: 0, lastDaysAgo: 7, by: 'Gareth', checks: 'site' },
  { id: 'in7', jobId: 'cherrywood', name: 'Weekly site safety inspection', frequency: 'Every Friday', dueIn: 0, lastDaysAgo: 7, by: 'Darragh', checks: 'site' },
  { id: 'in8', jobId: 'leeds', name: 'Mobile tower inspection, reception', frequency: 'Before use and every 7 days', dueIn: 3, lastDaysAgo: 4, by: 'Gareth', checks: 'tower' },
]

// Incidents and near misses

export interface Incident {
  id: string
  jobId: string
  kind: 'Near miss' | 'First aid' | 'Property damage'
  daysAgo: number
  what: string
  action: string
  closed: boolean
}

export const incidents: Incident[] = [
  { id: 'ic1', jobId: 'ifsc', kind: 'Near miss', daysAgo: 1, what: 'Ceiling tile dropped from a tower in zone B, landed inside the exclusion zone.', action: 'Exclusion zone barriers extended. Toolbox talk on tile handling at height.', closed: false },
  { id: 'ic2', jobId: 'manchester', kind: 'First aid', daysAgo: 4, what: 'Cut to the hand while cutting metal stud. Cleaned and dressed on site.', action: 'Cut resistant gloves issued to the drylining gang.', closed: true },
  { id: 'ic3', jobId: 'gcd', kind: 'Near miss', daysAgo: 6, what: 'Trailing 110V lead across the level 4 escape route.', action: 'Cable hooks installed along the corridor.', closed: true },
  { id: 'ic4', jobId: 'leeds', kind: 'Property damage', daysAgo: 9, what: 'Reception glass screen scratched during joinery delivery.', action: 'Protection film added. Tyne Joinery to replace the panel.', closed: false },
]

// People and training

export interface Person {
  id: string
  name: string
  role: string
  base: 'IE' | 'UK'
  jobId?: string
  /** Days until expiry for each card or course. Missing key = not required. */
  certs: Partial<Record<CertName, number>>
}

export type CertName = 'Safe Pass' | 'CSCS' | 'First aid' | 'Manual handling' | 'PASMA' | 'IPAF' | 'SMSTS'

export const CERTS: CertName[] = ['Safe Pass', 'CSCS', 'First aid', 'Manual handling', 'PASMA', 'IPAF', 'SMSTS']

export const people: Person[] = [
  { id: 'p1', name: 'John McCormack', role: 'Director of Construction', base: 'IE', certs: { 'Safe Pass': 610, 'Manual handling': 400 } },
  { id: 'p2', name: 'Kevin', role: 'Site Manager', base: 'IE', jobId: 'ifsc', certs: { 'Safe Pass': 22, 'First aid': 180, 'Manual handling': 300, PASMA: 700, SMSTS: 900 } },
  { id: 'p3', name: 'Niall', role: 'Site Manager', base: 'IE', jobId: 'sandyford', certs: { 'Safe Pass': 800, 'First aid': -12, 'Manual handling': 150, PASMA: 400, SMSTS: 1100 } },
  { id: 'p4', name: 'Sinead', role: 'Site Manager', base: 'IE', jobId: 'gcd', certs: { 'Safe Pass': 950, 'First aid': 500, 'Manual handling': 600, PASMA: 520, IPAF: 45, SMSTS: 700 } },
  { id: 'p5', name: 'Darragh', role: 'Site Manager', base: 'IE', jobId: 'cherrywood', certs: { 'Safe Pass': 300, 'First aid': 260, 'Manual handling': 28, PASMA: 980, SMSTS: 420 } },
  { id: 'p6', name: 'Gareth', role: 'Site Manager', base: 'UK', jobId: 'manchester', certs: { CSCS: 820, 'First aid': 330, 'Manual handling': 210, PASMA: 640, IPAF: 380, SMSTS: 15 } },
  { id: 'p7', name: 'Eoin', role: 'Assistant Site Manager', base: 'IE', jobId: 'ifsc', certs: { 'Safe Pass': 1200, 'First aid': 640, 'Manual handling': 700, PASMA: 1300 } },
  { id: 'p8', name: 'Patrick', role: 'Foreman', base: 'IE', jobId: 'gcd', certs: { 'Safe Pass': -5, 'Manual handling': 90, PASMA: 300, IPAF: 210 } },
  { id: 'p9', name: 'Aoife', role: 'Quantity Surveyor', base: 'IE', certs: { 'Safe Pass': 720 } },
  { id: 'p10', name: 'Tom', role: 'Quantity Surveyor', base: 'UK', certs: { CSCS: 560 } },
  { id: 'p11', name: 'Siobhan', role: 'EHSQ Manager', base: 'IE', certs: { 'Safe Pass': 1000, 'First aid': 420, 'Manual handling': 800, PASMA: 900 } },
  { id: 'p12', name: 'Mark', role: 'Contracts Manager', base: 'IE', certs: { 'Safe Pass': 480, 'Manual handling': 260, SMSTS: 600 } },
]

export function certState(days: number | undefined): DocState | 'na' {
  if (days === undefined) return 'na'
  if (days < 0) return 'expired'
  if (days <= 60) return 'expiring'
  return 'valid'
}

// Snags

export interface Snag {
  id: string
  jobId: string
  ref: string
  location: string
  item: string
  subId: string | 'roccul'
  raisedBy: 'Client' | 'Roccul' | 'Architect'
  raisedDaysAgo: number
  status: 'open' | 'fixed' | 'closed'
}

const snag = (jobId: string, n: number, location: string, item: string, subId: string, raisedBy: Snag['raisedBy'], raisedDaysAgo: number, status: Snag['status'] = 'open'): Snag => ({
  id: `${jobId}-s${n}`,
  jobId,
  ref: `SN-${String(n).padStart(3, '0')}`,
  location,
  item,
  subId,
  raisedBy,
  raisedDaysAgo,
  status,
})

export const snags: Snag[] = [
  snag('leeds', 1, 'Reception', 'Desk edge chipped on the visitor side', 'tynejoinery', 'Client', 6),
  snag('leeds', 2, 'Reception', 'Glass screen scratched, replace panel', 'tynejoinery', 'Client', 6),
  snag('leeds', 3, 'Meeting room 1', 'Paint touch up around the door frame', 'northumbria', 'Roccul', 5, 'fixed'),
  snag('leeds', 4, 'Meeting room 2', 'Light fitting not working', 'irwell', 'Client', 5),
  snag('leeds', 5, 'Open plan', 'Carpet tile lifting at the riser door', 'floorcraft', 'Roccul', 4),
  snag('leeds', 6, 'Open plan', 'Floor box lid missing, desk bank 4', 'irwell', 'Roccul', 4, 'fixed'),
  snag('leeds', 7, 'Kitchen', 'Mastic to the splashback incomplete', 'tynejoinery', 'Architect', 3),
  snag('leeds', 8, 'Kitchen', 'Scuff on the wall beside the fridge', 'northumbria', 'Roccul', 3, 'closed'),
  snag('leeds', 9, 'WC core', 'Door closer slamming', 'roccul', 'Client', 2),
  snag('leeds', 10, 'Stair core', 'Fire door signage missing', 'roccul', 'Architect', 2),
  snag('sandyford', 1, 'Level 1 open plan', 'Skirting gap at the column, re-seal', 'drywall', 'Roccul', 3),
  snag('sandyford', 2, 'Tea point', 'Worktop joint visible, re-polish', 'murphy', 'Roccul', 2),
  snag('sandyford', 3, 'Level 1 corridor', 'Ceiling tile stained beside the AHU', 'kilbride', 'Roccul', 2, 'fixed'),
  snag('ifsc', 1, 'Level 3, comms room', 'Containment lid missing at the entry', 'kilbride', 'Roccul', 4),
  snag('ifsc', 2, 'Level 2, stair core', 'Plasterboard corner damaged', 'drywall', 'Roccul', 3),
]

// Handover

export interface HandoverItem {
  id: string
  name: string
  detail: string
  owner: string
  /** Applies to Irish jobs, UK jobs or both. */
  country?: 'IE' | 'UK'
  bcarOnly?: boolean
}

export const HANDOVER: HandoverItem[] = [
  { id: 'om', name: 'O&M manual', detail: 'Operation and maintenance manuals from every trade, compiled', owner: 'Site manager' },
  { id: 'asbuilt', name: 'As-built drawings', detail: 'Final architectural and M&E drawings', owner: 'Design team' },
  { id: 'elec-ie', name: 'Electrical completion certificate', detail: 'Safe Electric completion certificate from the registered contractor', owner: 'Kilbride M&E', country: 'IE' },
  { id: 'elec-uk', name: 'Electrical installation certificate', detail: 'EIC to BS 7671 from the electrical contractor', owner: 'Irwell Electrical', country: 'UK' },
  { id: 'fa-ie', name: 'Fire alarm certificate', detail: 'Commissioning certificate to IS 3218', owner: 'M&E contractor', country: 'IE' },
  { id: 'el-ie', name: 'Emergency lighting certificate', detail: 'Commissioning certificate to IS 3217', owner: 'M&E contractor', country: 'IE' },
  { id: 'fa-uk', name: 'Fire alarm certificate', detail: 'Commissioning certificate to BS 5839', owner: 'M&E contractor', country: 'UK' },
  { id: 'el-uk', name: 'Emergency lighting certificate', detail: 'Commissioning certificate to BS 5266', owner: 'M&E contractor', country: 'UK' },
  { id: 'mech', name: 'Mechanical commissioning records', detail: 'Air and water balancing, BMS points list', owner: 'M&E contractor' },
  { id: 'firestop', name: 'Fire stopping register', detail: 'Every penetration logged with photos', owner: 'Fire stopping contractor' },
  { id: 'safety-file-ie', name: 'Safety File', detail: 'Handed to the PSDP for the client', owner: 'Health and safety', country: 'IE' },
  { id: 'hs-file-uk', name: 'Health and safety file', detail: 'Handed to the principal designer for the client', owner: 'Health and safety', country: 'UK' },
  { id: 'ccc', name: 'Certificate of Compliance on Completion', detail: 'Lodged on the BCMS by the assigned certifier', owner: 'Assigned certifier', country: 'IE', bcarOnly: true },
  { id: 'warranties', name: 'Warranties and guarantees', detail: 'Product and workmanship warranties from each trade', owner: 'QS' },
  { id: 'keys', name: 'Keys, fobs and access cards', detail: 'Schedule signed by the client', owner: 'Site manager' },
  { id: 'training', name: 'Client training', detail: 'BMS, lighting controls and AV demonstrated to the facilities team', owner: 'M&E contractor' },
  { id: 'snags', name: 'Snag list closed', detail: 'All client and architect snags closed', owner: 'Site manager' },
]

/** Handover items already received on each job, by item id. */
export const handoverReceived: Record<string, string[]> = {
  leeds: ['asbuilt', 'elec-uk', 'fa-uk', 'el-uk', 'mech', 'warranties', 'training'],
  sandyford: ['asbuilt', 'firestop'],
  ifsc: [],
  gcd: [],
  cherrywood: [],
  ballsbridge: [],
  manchester: ['firestop'],
}

/** Jobs that needed a Fire Safety Certificate, so BCAR completion applies. */
export const bcarJobs = ['ifsc', 'gcd']

// Documents

export interface Drawing {
  id: string
  jobId: string
  number: string
  title: string
  rev: string
  daysAgo: number
}

export interface Rfi {
  id: string
  jobId: string
  ref: string
  subject: string
  to: string
  raisedDaysAgo: number
  /** Days until a reply is due. Negative = overdue. */
  dueIn: number
  answered: boolean
}

export const drawings: Drawing[] = [
  { id: 'dw1', jobId: 'ifsc', number: 'A-201', title: 'Level 2 general arrangement', rev: 'C', daysAgo: 21 },
  { id: 'dw2', jobId: 'ifsc', number: 'A-301', title: 'Level 2 reflected ceiling plan', rev: 'D', daysAgo: 6 },
  { id: 'dw3', jobId: 'ifsc', number: 'A-302', title: 'Level 3 reflected ceiling plan', rev: 'C', daysAgo: 14 },
  { id: 'dw4', jobId: 'ifsc', number: 'M-401', title: 'Mechanical services, level 2', rev: 'B', daysAgo: 30 },
  { id: 'dw5', jobId: 'ifsc', number: 'E-501', title: 'Lighting layout, levels 2 and 3', rev: 'C', daysAgo: 11 },
  { id: 'dw6', jobId: 'gcd', number: 'A-110', title: 'Level 4 partition setting out', rev: 'B', daysAgo: 9 },
  { id: 'dw7', jobId: 'leeds', number: 'A-050', title: 'Reception joinery details', rev: 'E', daysAgo: 3 },
  { id: 'dw8', jobId: 'manchester', number: 'A-700', title: 'Level 7 riser fire stopping details', rev: 'B', daysAgo: 5 },
  { id: 'dw9', jobId: 'sandyford', number: 'A-220', title: 'Tea point elevations', rev: 'C', daysAgo: 12 },
]

export const rfis: Rfi[] = [
  { id: 'rf1', jobId: 'ifsc', ref: 'RFI-022', subject: 'Zone C ceiling void depth clashes with the ductwork at gridline F', to: 'Architect', raisedDaysAgo: 8, dueIn: -3, answered: false },
  { id: 'rf2', jobId: 'ifsc', ref: 'RFI-023', subject: 'Door hardware schedule for the glazed partitions', to: 'Architect', raisedDaysAgo: 4, dueIn: 3, answered: false },
  { id: 'rf3', jobId: 'ifsc', ref: 'RFI-019', subject: 'Comms room cooling unit position', to: 'M&E consultant', raisedDaysAgo: 20, dueIn: -13, answered: true },
  { id: 'rf4', jobId: 'manchester', ref: 'RFI-031', subject: 'Fire stopping specification for level 7 riser walls', to: 'Architect', raisedDaysAgo: 6, dueIn: 1, answered: false },
  { id: 'rf5', jobId: 'gcd', ref: 'RFI-014', subject: 'Raised floor finished height at the lift lobby', to: 'Architect', raisedDaysAgo: 3, dueIn: 4, answered: false },
  { id: 'rf6', jobId: 'leeds', ref: 'RFI-012', subject: 'Replacement glass specification for the reception screen', to: 'Architect', raisedDaysAgo: 5, dueIn: -1, answered: false },
]
