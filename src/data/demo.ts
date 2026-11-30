import type { Currency, Persona } from './types'

/** Approximate rate used to show UK jobs in euro on summary figures. */
export const GBP_TO_EUR = 1.16

export const NOW = new Date()

export const personas: Persona[] = [
  { role: 'director', name: 'John McCormack', title: 'Director of Construction', initials: 'JM' },
  { role: 'qs', name: 'Aoife', title: 'Quantity Surveyor, Dublin jobs', initials: 'A', jobs: ['ifsc', 'sandyford', 'gcd', 'cherrywood', 'ballsbridge'] },
  { role: 'site', name: 'Kevin', title: 'Site Manager, IFSC office fit-out', initials: 'K', jobs: ['ifsc'] },
  { role: 'hs', name: 'Siobhan', title: 'EHSQ Manager', initials: 'S' },
  { role: 'office', name: 'Laura', title: 'Financial Controller', initials: 'L' },
]

export const roleLabel = { director: 'Director', qs: 'QS', site: 'Site manager', hs: 'EHSQ manager', office: 'Financial controller' } as const

export const toEur = (v: number, c: Currency) => (c === 'GBP' ? v * GBP_TO_EUR : v)

export function daysAgoDate(days: number) {
  const d = new Date(NOW)
  d.setDate(d.getDate() - days)
  return d
}

export function fmtDate(d: Date, withYear = false) {
  return d.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })
}

export const dateAgo = (days: number, withYear = false) => fmtDate(daysAgoDate(days), withYear)
/** A date this many days from today. */
export const dateIn = (days: number, withYear = false) => fmtDate(daysAgoDate(-days), withYear)

export function relDay(daysFromNow: number) {
  if (daysFromNow === 0) return 'today'
  if (daysFromNow === 1) return 'tomorrow'
  if (daysFromNow === -1) return 'yesterday'
  if (daysFromNow < 0) return `${-daysFromNow} days ago`
  return `in ${daysFromNow} days`
}

export function money(v: number, c: Currency = 'EUR', compact = false) {
  const sym = c === 'GBP' ? '£' : '€'
  const neg = v < 0 ? '-' : ''
  const a = Math.abs(v)
  if (compact) {
    if (a >= 1_000_000) return `${neg}${sym}${(a / 1_000_000).toFixed(2)}m`
    if (a >= 10_000) return `${neg}${sym}${Math.round(a / 1000)}k`
  }
  return `${neg}${sym}${Math.round(a).toLocaleString('en-IE')}`
}

export const pct = (v: number) => `${v.toFixed(1)}%`

/** "2 hours ago", "Yesterday", or a date such as "28 Oct" */
export function ageLabel(hours: number) {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} minutes ago`
  if (hours < 24) return `${Math.round(hours)} hour${Math.round(hours) === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  if (days === 1) return 'yesterday'
  return dateAgo(days)
}
