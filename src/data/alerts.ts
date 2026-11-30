import type { AlertItem, AlertRule } from './types'

export const alertRules: AlertRule[] = [
  { id: 'r1', kind: 'behind', name: 'Job falling behind', threshold: 'Daily log or programme shows 3 or more days behind', to: ['director', 'site'], channels: ['Teams', 'Email'], enabled: true },
  { id: 'r2', kind: 'stale-programme', name: 'Programme not updated', threshold: 'No Procore programme update in 14 days', to: ['site', 'director'], channels: ['Email'], enabled: true },
  { id: 'r3', kind: 'margin', name: 'Margin drop', threshold: 'Forecast margin falls by 1 point or goes below 8%', to: ['director', 'qs'], channels: ['Email', 'Teams'], enabled: true },
  { id: 'r4', kind: 'stale-pl', name: 'P&L not updated', threshold: 'QS P&L not saved in 28 days', to: ['qs', 'director'], channels: ['Email'], enabled: true },
  { id: 'r6', kind: 'docs', name: 'Subcontractor document lapsing', threshold: 'Insurance or tax clearance within 30 days of expiry, and again on the day it lapses', to: ['hs', 'office'], channels: ['Email'], enabled: true },
  { id: 'r7', kind: 'rams', name: 'RAMS waiting for review', threshold: 'Submitted more than 2 working days ago', to: ['hs', 'site'], channels: ['Teams'], enabled: true },
  { id: 'r5', kind: 'hire', name: 'Hire past off-hire date', threshold: '1 day past to the site manager, 14 days past to the director', to: ['site', 'director'], channels: ['Email'], enabled: true },
]

export const alertFeed: AlertItem[] = [
  { id: 'a11', kind: 'docs', jobId: 'manchester', hoursAgo: 3, channel: 'Email', to: ['hs', 'office'], title: 'Northwest Fire Stopping public liability lapsed', body: 'Expired 2 days ago. Blocked from site sign-in in RealSafe until a new certificate is received.' },
  { id: 'a12', kind: 'docs', jobId: 'sandyford', hoursAgo: 20, channel: 'Email', to: ['office'], title: 'Murphy Joinery tax clearance not in date', body: 'Revenue verification shows it is no longer in date. Payment on hold.' },
  { id: 'a13', kind: 'rams', jobId: 'gcd', hoursAgo: 8, channel: 'Teams', to: ['hs', 'site'], title: 'Fire stopping RAMS waiting 4 days', body: 'Brennan Fire Protection, risers and service penetrations, revision 2.' },
  { id: 'a1', kind: 'behind', jobId: 'ifsc', hoursAgo: 2, channel: 'Teams', to: ['director', 'site'], title: 'IFSC office fit-out is falling behind', body: 'Daily log this morning: ceilings crew 3 of 5, zone C grid not started. Ceilings about 6 days behind. The Procore programme still shows on time.' },
  { id: 'a2', kind: 'stale-programme', jobId: 'ifsc', hoursAgo: 26, channel: 'Email', to: ['site', 'director'], title: 'IFSC programme not updated in 25 days', body: 'Last Procore programme update was 25 days ago. Two daily logs since then mention delays.' },
  { id: 'a3', kind: 'stale-pl', jobId: 'ifsc', hoursAgo: 120, channel: 'Email', to: ['qs', 'director'], title: 'IFSC P&L not updated in 28 days', body: 'The QS P&L on SharePoint was last saved 28 days ago. Forecast may not include the ceilings delay.' },
  { id: 'a4', kind: 'margin', jobId: 'manchester', hoursAgo: 9 * 24, channel: 'Email', to: ['director', 'qs'], title: 'Manchester margin down to 6.1%', body: 'Forecast margin fell from 8.4% to 6.1% at the latest P&L. Ceilings and preliminaries over budget.' },
  { id: 'a5', kind: 'hire', jobId: 'gcd', hoursAgo: 5, channel: 'Email', to: ['site', 'director'], title: 'Extension lead on hire 92 days at Grand Canal Dock', body: '110V extension lead, HSS Hire, was due off hire 78 days ago.' },
  { id: 'a6', kind: 'hire', jobId: 'leeds', hoursAgo: 5, channel: 'Email', to: ['site', 'director'], title: 'Pallet truck 80 days past off-hire at Newcastle', body: 'Pallet truck, Speedy Hire, planned for 30 days. Now on hire 110 days.' },
  { id: 'a7', kind: 'stale-programme', jobId: 'leeds', hoursAgo: 28, channel: 'Email', to: ['site', 'director'], title: 'Newcastle programme not updated in 14 days', body: 'Last Procore programme update was 14 days ago.' },
  { id: 'a8', kind: 'hire', jobId: 'ifsc', hoursAgo: 30, channel: 'Email', to: ['site'], title: 'Scissor lift past off-hire at IFSC', body: 'Genie GS-1932, HSS Hire, 19 days past its expected off-hire date.' },
  { id: 'a9', kind: 'behind', jobId: 'manchester', hoursAgo: 28, channel: 'Teams', to: ['director', 'site'], title: 'Manchester ceilings 3 days behind', body: 'Ceiling boards delivered 3 days late. Extra crew booked for Saturday.' },
  { id: 'a10', kind: 'margin', jobId: 'leeds', hoursAgo: 21 * 24, channel: 'Email', to: ['director', 'qs'], title: 'Newcastle margin below 8%', body: 'Forecast margin at 5.4% after the reception joinery rework.' },
]
