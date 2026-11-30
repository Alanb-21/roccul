import type { HireItem } from './types'

const h = (id: string, jobId: string, item: string, supplier: HireItem['supplier'], ref: string, startedDaysAgo: number, plannedDays: number, weeklyRate: number): HireItem => ({
  id,
  jobId,
  item,
  supplier,
  ref,
  startedDaysAgo,
  plannedDays,
  weeklyRate,
})

/** Rates are per week in the job's currency. */
export const hireItems: HireItem[] = [
  h('h1', 'ifsc', 'Scissor lift, Genie GS-1932', 'HSS Hire', 'HSS-448120', 61, 42, 310),
  h('h2', 'ifsc', 'Aluminium tower, 5 m', 'HSS Hire', 'HSS-449377', 40, 56, 95),
  h('h3', 'ifsc', 'Dehumidifier, 110V', 'Speedy Hire', 'SPD-IE-20931', 33, 21, 52),
  h('h4', 'gcd', '110V extension lead, 14 m', 'HSS Hire', 'HSS-441002', 92, 14, 7),
  h('h5', 'gcd', 'Scissor lifts x2, Skyjack 3219', 'Liffey Plant Hire', 'LPH-7718', 50, 70, 290),
  h('h6', 'gcd', 'Welfare cabin, 32 ft', 'Liffey Plant Hire', 'LPH-7652', 58, 168, 210),
  h('h7', 'sandyford', 'Site heaters x2, 110V', 'Speedy Hire', 'SPD-IE-20540', 35, 28, 48),
  h('h8', 'sandyford', 'Floor saw, petrol', 'HSS Hire', 'HSS-450211', 9, 14, 140),
  h('h9', 'cherrywood', 'Mobile tower, 3 m', 'HSS Hire', 'HSS-450016', 20, 42, 85),
  h('h10', 'cherrywood', 'Transformer, 3 kVA', 'HSS Hire', 'HSS-445873', 70, 30, 12),
  h('h11', 'ballsbridge', 'Breaker, 110V', 'HSS Hire', 'HSS-451190', 4, 10, 65),
  h('h12', 'manchester', 'Scissor lift, Skyjack 3219', 'Speedy Hire', 'SPD-UK-88213', 75, 60, 275),
  h('h13', 'manchester', 'Podium steps x4', 'Speedy Hire', 'SPD-UK-88214', 75, 120, 36),
  h('h14', 'manchester', 'Dust extractor, M class', 'HSS Hire', 'HSS-UK-301877', 48, 21, 58),
  h('h15', 'leeds', 'Site heater, 110V', 'HSS Hire', 'HSS-UK-302411', 30, 60, 44),
  h('h16', 'leeds', 'Pallet truck', 'Speedy Hire', 'SPD-UK-87120', 110, 30, 22),
]
