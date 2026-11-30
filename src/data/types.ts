export type Currency = 'EUR' | 'GBP'

export type StageName =
  | 'Strip-out'
  | 'First fix M&E'
  | 'Partitions'
  | 'Ceilings'
  | 'Second fix'
  | 'Finishes'
  | 'Snagging'
  | 'Handover'

export interface StagePlan {
  name: StageName
  /** Planned start and finish, in days from the job start. */
  plannedStart: number
  plannedEnd: number
  /** Actual start in days from the job start, if started. */
  actualStart?: number
  /** Actual finish if complete, otherwise the current forecast finish. */
  actualEnd?: number
  complete: boolean
}

export interface DailyLog {
  id: string
  daysAgo: number
  time: string
  author: string
  text: string
  /** Note mentions a delay that the programme does not show yet. */
  flagged?: boolean
}

export interface Subcontractor {
  company: string
  trade: string
  onSite: number
}

export interface TradeLine {
  trade: string
  budget: number
  forecast: number
  toDate: number
}

export interface Job {
  id: string
  name: string
  location: string
  country: 'IE' | 'UK'
  currency: Currency
  siteManager: string
  qs: string
  stage: StageName
  /** Days ahead (+) or behind (-), best current knowledge. */
  daysVariance: number
  /** What the Procore programme itself shows. */
  programmeVariance: number
  /** Where daysVariance came from. */
  varianceSource: 'programme' | 'daily log'
  programmeUpdatedDaysAgo: number
  lastLogHoursAgo: number
  plUpdatedDaysAgo: number
  contractValue: number
  approvedVariations: number
  costToDate: number
  committedCost: number
  forecastFinalCost: number
  /** Forecast margin at the previous P&L, for trend. */
  previousMargin: number
  startedDaysAgo: number
  programmeDays: number
  stages: StagePlan[]
  logs: DailyLog[]
  subcontractors: Subcontractor[]
  trades: TradeLine[]
}

export interface HireItem {
  id: string
  jobId: string
  item: string
  supplier: 'HSS Hire' | 'Speedy Hire' | 'Liffey Plant Hire'
  ref: string
  startedDaysAgo: number
  /** Planned hire length in days. Expected off-hire = start + this. */
  plannedDays: number
  weeklyRate: number
}

export type Role = 'director' | 'qs' | 'site' | 'hs' | 'office'

export interface Persona {
  role: Role
  name: string
  title: string
  initials: string
  jobs?: string[]
}

export type AlertKind = 'behind' | 'stale-programme' | 'margin' | 'hire' | 'stale-pl' | 'docs' | 'rams'

export interface AlertItem {
  id: string
  kind: AlertKind
  jobId: string
  hoursAgo: number
  title: string
  body: string
  channel: 'Email' | 'Teams'
  to: Role[]
}

export interface AlertRule {
  id: string
  kind: AlertKind
  name: string
  threshold: string
  to: Role[]
  channels: ('Email' | 'Teams')[]
  enabled: boolean
}
