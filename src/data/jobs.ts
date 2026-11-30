import type { DailyLog, Job, StageName, StagePlan, Subcontractor, TradeLine } from './types'

export const STAGES: StageName[] = ['Strip-out', 'First fix M&E', 'Partitions', 'Ceilings', 'Second fix', 'Finishes', 'Snagging', 'Handover']

/** Typical fit-out sequence, as fractions of the programme. */
const TEMPLATE: Record<StageName, [number, number]> = {
  'Strip-out': [0, 0.1],
  'First fix M&E': [0.08, 0.35],
  Partitions: [0.2, 0.45],
  Ceilings: [0.4, 0.62],
  'Second fix': [0.55, 0.78],
  Finishes: [0.68, 0.88],
  Snagging: [0.85, 0.96],
  Handover: [0.96, 1],
}

function buildStages(total: number, current: StageName, slips: Partial<Record<StageName, number>> = {}): StagePlan[] {
  const ci = STAGES.indexOf(current)
  return STAGES.map((name, i) => {
    const [s, e] = TEMPLATE[name]
    const plannedStart = Math.round(s * total)
    const plannedEnd = Math.round(e * total)
    const slip = slips[name] ?? 0
    if (i < ci) return { name, plannedStart, plannedEnd, actualStart: plannedStart + Math.min(slip, 1), actualEnd: plannedEnd + slip, complete: true }
    if (i === ci) return { name, plannedStart, plannedEnd, actualStart: plannedStart + Math.max(0, Math.round(slip / 2)), actualEnd: plannedEnd + slip, complete: false }
    return { name, plannedStart, plannedEnd, complete: false }
  })
}

const TRADE_WEIGHTS: [string, number][] = [
  ['Preliminaries', 0.12],
  ['Strip-out and demolition', 0.04],
  ['Mechanical', 0.2],
  ['Electrical', 0.16],
  ['Drylining and partitions', 0.13],
  ['Ceilings', 0.08],
  ['Joinery', 0.1],
  ['Flooring', 0.07],
  ['Decoration', 0.04],
  ['Glazing and doors', 0.06],
]

/** Small, fixed differences so trades do not all land exactly on budget. */
const NOISE = [0.004, -0.006, 0.003, -0.002, 0.005, -0.004, 0.002, -0.003, 0.006, -0.005]

/** Splits a job's budget, forecast and cost to date across trades so every line adds back to the job totals. Any overrun lands on the trades named in `over`. */
function buildTrades(budgetTotal: number, forecastTotal: number, toDateTotal: number, over: Record<string, number> = {}): TradeLine[] {
  const round = (v: number) => Math.round(v / 100) * 100
  const budgets = TRADE_WEIGHTS.map(([, w]) => round(budgetTotal * w))
  budgets[budgets.length - 1] += budgetTotal - budgets.reduce((a, b) => a + b, 0)
  const base = budgets.map((b, i) => b * (1 + NOISE[i]))
  const residual = forecastTotal - base.reduce((a, b) => a + b, 0)
  const keys = Object.keys(over)
  const weightOf = (i: number) => (keys.length ? (over[TRADE_WEIGHTS[i][0]] ?? 0) * budgets[i] : budgets[i])
  const wSum = TRADE_WEIGHTS.reduce((s, _, i) => s + weightOf(i), 0)
  const forecasts = base.map((b, i) => round(b + (residual * weightOf(i)) / wSum))
  forecasts[0] += forecastTotal - forecasts.reduce((a, b) => a + b, 0)
  const ratio = toDateTotal / forecastTotal
  const toDates = forecasts.map((f) => round(f * ratio))
  toDates[0] += toDateTotal - toDates.reduce((a, b) => a + b, 0)
  return TRADE_WEIGHTS.map(([trade], i) => ({ trade, budget: budgets[i], forecast: forecasts[i], toDate: toDates[i] }))
}

const log = (id: string, daysAgo: number, time: string, author: string, text: string, flagged = false): DailyLog => ({ id, daysAgo, time, author, text, flagged })
const sub = (company: string, trade: string, onSite: number): Subcontractor => ({ company, trade, onSite })

export const jobs: Job[] = [
  {
    id: 'ifsc',
    name: 'IFSC office fit-out',
    location: 'IFSC, Dublin 1',
    country: 'IE',
    currency: 'EUR',
    siteManager: 'Kevin',
    qs: 'Aoife',
    stage: 'Ceilings',
    daysVariance: -6,
    programmeVariance: 0,
    varianceSource: 'daily log',
    programmeUpdatedDaysAgo: 26,
    lastLogHoursAgo: 2,
    plUpdatedDaysAgo: 33,
    contractValue: 2_350_000,
    approvedVariations: 86_000,
    costToDate: 1_412_000,
    committedCost: 1_905_000,
    forecastFinalCost: 2_238_000,
    previousMargin: 9.4,
    startedDaysAgo: 92,
    programmeDays: 154,
    stages: buildStages(154, 'Ceilings', { Partitions: 2, Ceilings: 6 }),
    logs: [
      log('i1', 0, '07:40', 'Kevin', 'Ceilings crew 3 of 5 in again. Zone C grid still not started. M&E second fix waiting on ceilings in zones B and C.', true),
      log('i2', 4, '16:10', 'Kevin', 'Ceilings now running about 6 days behind. Ceiling contractor short of labour all week. Raised with their contracts manager.', true),
      log('i3', 9, '15:30', 'Kevin', 'Zone B ceiling grid finished 2 days late. Second fix electrics in zone B pushed to Monday.', true),
      log('i4', 12, '08:05', 'Kevin', 'Partitions signed off on levels 2 and 3. Handed over to ceilings.'),
      log('i5', 18, '12:20', 'Kevin', 'Comms room containment complete. Data contractor starts next week.'),
    ],
    subcontractors: [
      sub('Apex Ceilings', 'Ceilings', 3),
      sub('Kilbride M&E', 'Mechanical and electrical', 14),
      sub('Drywall Dynamics', 'Drylining', 6),
      sub('Secure Data Cabling', 'Data', 4),
      sub('Liffey Glazing', 'Glazing', 3),
      sub('Brennan Fire Protection', 'Fire stopping', 2),
    ],
    trades: [],
  },
  {
    id: 'sandyford',
    name: 'Sandyford HQ refurbishment',
    location: 'Sandyford, Dublin 18',
    country: 'IE',
    currency: 'EUR',
    siteManager: 'Niall',
    qs: 'Aoife',
    stage: 'Second fix',
    daysVariance: 2,
    programmeVariance: 2,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 3,
    lastLogHoursAgo: 5,
    plUpdatedDaysAgo: 6,
    contractValue: 1_840_000,
    approvedVariations: 42_000,
    costToDate: 1_190_000,
    committedCost: 1_520_000,
    forecastFinalCost: 1_652_000,
    previousMargin: 12.0,
    startedDaysAgo: 82,
    programmeDays: 126,
    stages: buildStages(126, 'Second fix', { Ceilings: -1, 'Second fix': -2 }),
    logs: [
      log('s1', 0, '08:15', 'Niall', 'Second fix lighting complete on level 1. Moving to level 2 tomorrow.'),
      log('s2', 2, '14:40', 'Niall', 'Tea point joinery delivered and checked. Fitting starts Thursday.'),
      log('s3', 6, '09:00', 'Niall', 'Client walk round, happy with progress. Two small changes to signage logged.'),
    ],
    subcontractors: [
      sub('Kilbride M&E', 'Mechanical and electrical', 12),
      sub('Murphy Joinery', 'Joinery', 5),
      sub('Floorline Contracts', 'Flooring', 4),
      sub('Drywall Dynamics', 'Drylining', 3),
    ],
    trades: [],
  },
  {
    id: 'gcd',
    name: 'Grand Canal Dock CAT A',
    location: 'Grand Canal Dock, Dublin 2',
    country: 'IE',
    currency: 'EUR',
    siteManager: 'Sinead',
    qs: 'Aoife',
    stage: 'Partitions',
    daysVariance: 0,
    programmeVariance: 0,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 5,
    lastLogHoursAgo: 3,
    plUpdatedDaysAgo: 12,
    contractValue: 3_620_000,
    approvedVariations: 118_000,
    costToDate: 1_480_000,
    committedCost: 2_910_000,
    forecastFinalCost: 3_318_000,
    previousMargin: 11.1,
    startedDaysAgo: 60,
    programmeDays: 168,
    stages: buildStages(168, 'Partitions'),
    logs: [
      log('g1', 0, '07:55', 'Sinead', 'Partitions on level 4 complete. Level 5 setting out done.'),
      log('g2', 3, '15:20', 'Sinead', 'Riser fire stopping inspected, two penetrations to redo.'),
    ],
    subcontractors: [
      sub('Drywall Dynamics', 'Drylining', 18),
      sub('Kilbride M&E', 'Mechanical and electrical', 20),
      sub('Brennan Fire Protection', 'Fire stopping', 4),
      sub('Dublin Raised Floors', 'Raised access floor', 6),
    ],
    trades: [],
  },
  {
    id: 'cherrywood',
    name: 'Cherrywood office CAT B',
    location: 'Cherrywood, Dublin 18',
    country: 'IE',
    currency: 'EUR',
    siteManager: 'Darragh',
    qs: 'Aoife',
    stage: 'First fix M&E',
    daysVariance: 1,
    programmeVariance: 1,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 8,
    lastLogHoursAgo: 6,
    plUpdatedDaysAgo: 19,
    contractValue: 1_260_000,
    approvedVariations: 24_000,
    costToDate: 310_000,
    committedCost: 820_000,
    forecastFinalCost: 1_118_000,
    previousMargin: 13.0,
    startedDaysAgo: 22,
    programmeDays: 112,
    stages: buildStages(112, 'First fix M&E', { 'First fix M&E': -1 }),
    logs: [log('c1', 1, '16:30', 'Darragh', 'First fix containment level 3 done. Sprinkler mains tested.')],
    subcontractors: [
      sub('Kilbride M&E', 'Mechanical and electrical', 11),
      sub('Brennan Fire Protection', 'Sprinklers', 4),
      sub('Drywall Dynamics', 'Drylining', 2),
    ],
    trades: [],
  },
  {
    id: 'ballsbridge',
    name: 'Ballsbridge office refurbishment',
    location: 'Ballsbridge, Dublin 4',
    country: 'IE',
    currency: 'EUR',
    siteManager: 'Darragh',
    qs: 'Aoife',
    stage: 'Strip-out',
    daysVariance: 0,
    programmeVariance: 0,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 2,
    lastLogHoursAgo: 20,
    plUpdatedDaysAgo: 4,
    contractValue: 465_000,
    approvedVariations: 0,
    costToDate: 38_000,
    committedCost: 140_000,
    forecastFinalCost: 401_000,
    previousMargin: 13.8,
    startedDaysAgo: 4,
    programmeDays: 70,
    stages: buildStages(70, 'Strip-out'),
    logs: [log('b1', 1, '15:00', 'Darragh', 'Strip-out of ground floor under way. Asbestos survey clear.')],
    subcontractors: [sub('Eastside Demolition', 'Strip-out', 6), sub('Kilbride M&E', 'Isolations', 2)],
    trades: [],
  },
  {
    id: 'manchester',
    name: 'Manchester office fit-out',
    location: 'Spinningfields, Manchester',
    country: 'UK',
    currency: 'GBP',
    siteManager: 'Gareth',
    qs: 'Tom',
    stage: 'Ceilings',
    daysVariance: -3,
    programmeVariance: -3,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 11,
    lastLogHoursAgo: 4,
    plUpdatedDaysAgo: 9,
    contractValue: 2_480_000,
    approvedVariations: 64_000,
    costToDate: 1_602_000,
    committedCost: 2_190_000,
    forecastFinalCost: 2_389_000,
    previousMargin: 8.4,
    startedDaysAgo: 80,
    programmeDays: 140,
    stages: buildStages(140, 'Ceilings', { Partitions: 2, Ceilings: 3 }),
    logs: [
      log('m1', 1, '10:20', 'Gareth', 'Ceiling board delivery came in 3 days late. Recovering with an extra crew Saturday.'),
      log('m2', 5, '15:45', 'Gareth', 'Extra fire stopping requested by building control on level 7 risers. Logged as a variation, not priced yet.'),
    ],
    subcontractors: [
      sub('Northern Partitions', 'Drylining', 10),
      sub('Pennine Ceilings', 'Ceilings', 7),
      sub('Irwell Electrical', 'Electrical', 9),
      sub('Bridgewater Mechanical', 'Mechanical', 6),
      sub('Northwest Fire Stopping', 'Fire stopping', 3),
    ],
    trades: [],
  },
  {
    id: 'leeds',
    name: 'Newcastle office refurbishment',
    location: 'Quayside, Newcastle',
    country: 'UK',
    currency: 'GBP',
    siteManager: 'Gareth',
    qs: 'Tom',
    stage: 'Finishes',
    daysVariance: -1,
    programmeVariance: -1,
    varianceSource: 'programme',
    programmeUpdatedDaysAgo: 15,
    lastLogHoursAgo: 26,
    plUpdatedDaysAgo: 21,
    contractValue: 1_120_000,
    approvedVariations: 18_000,
    costToDate: 870_000,
    committedCost: 1_010_000,
    forecastFinalCost: 1_076_000,
    previousMargin: 7.1,
    startedDaysAgo: 86,
    programmeDays: 112,
    stages: buildStages(112, 'Finishes', { 'Second fix': 1, Finishes: 1 }),
    logs: [log('l1', 1, '11:00', 'Gareth', 'Joinery reworked on reception desk, supplier error. Cost to be agreed.')],
    subcontractors: [
      sub('Tyne Joinery', 'Joinery', 5),
      sub('Northumbria Decorators', 'Decoration', 6),
      sub('Irwell Electrical', 'Electrical', 4),
      sub('Floorcraft North', 'Flooring', 3),
    ],
    trades: [],
  },
]

const OVERRUNS: Record<string, Record<string, number>> = {
  ifsc: { Ceilings: 0.09, Preliminaries: 0.04 },
  manchester: { Ceilings: 0.12, Preliminaries: 0.07, 'Drylining and partitions': 0.05 },
  leeds: { Joinery: 0.14, Preliminaries: 0.05 },
}

for (const j of jobs) {
  const budget = Math.round(((j.contractValue + j.approvedVariations) * 0.88) / 1000) * 1000
  j.trades = buildTrades(budget, j.forecastFinalCost, j.costToDate, OVERRUNS[j.id])
}

export const jobById = (id: string) => jobs.find((j) => j.id === id)!
