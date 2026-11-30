export interface Source {
  id: string
  name: string
  reads: string
  how: string
  connected: boolean
  syncedHoursAgo?: number
  detail: string
}

export const sources: Source[] = [
  { id: 'procore', name: 'Procore', reads: 'Programme, daily logs, drawings and RFIs', how: 'Read every 15 minutes, daily log entries written back', connected: true, syncedHoursAgo: 0.2, detail: '7 live projects. Daily log entries are checked for delay words such as behind, late, short of labour and waiting on. Drawing revisions and RFIs feed each job page.' },
  { id: 'msproject', name: 'Microsoft Project', reads: 'Master programmes', how: 'Read from the .mpp files on SharePoint', connected: true, syncedHoursAgo: 1, detail: '7 master programmes. Baseline dates are compared with the Procore programme and daily logs.' },
  { id: 'sharepoint', name: 'SharePoint and Excel', reads: 'QS P&Ls, tenders and company documents', how: 'Reads each workbook and folder when it is saved', connected: true, syncedHoursAgo: 0.4, detail: '7 P&L workbooks, the estimating folder for tenders, and the company compliance folder with ISO certificates and insurances.' },
  { id: 'outlook', name: 'Outlook and Teams', reads: 'Alerts and requests', how: 'Sends from each user\'s own mailbox', connected: true, syncedHoursAgo: 2, detail: 'Alerts, off-hire requests, document requests, RFI chasers and valuations go out by email or Teams, from the person who sent them.' },
  { id: 'realsafe', name: 'RealSafe', reads: 'Inductions, site sign-in and RAMS sign-on', how: 'Read live, approved RAMS pushed back', connected: true, syncedHoursAgo: 0.1, detail: 'Who is on each site right now, induction records, and operatives signed onto each RAMS. Subcontractors with lapsed insurance are refused at sign-in.' },
  { id: 'revenue', name: 'Revenue ROS', reads: 'RCT and tax clearance', how: 'eRCT payment notifications, tax clearance checks', connected: true, syncedHoursAgo: 4, detail: 'Payment notifications filed before each Irish subcontractor payment, deduction authorisations issued, and tax clearance access numbers verified.' },
  { id: 'hmrc', name: 'HMRC CIS', reads: 'UK subcontractor verification', how: 'Verification and monthly returns', connected: true, syncedHoursAgo: 24, detail: 'Subcontractors verified before first payment. Deductions collected for the monthly return due by the 19th.' },
  { id: 'hire', name: 'Hire records', reads: 'Equipment on hire', how: 'Supplier statements imported each morning', connected: true, syncedHoursAgo: 3, detail: 'HSS Hire, Speedy Hire and Liffey Plant Hire statements. 16 items on hire.' },
  { id: 'accounts', name: 'Accounts package', reads: 'Purchase orders, invoices and payments', how: 'Two-way link, confirmed at the audit', connected: false, detail: 'Supplier invoices matched to purchase orders and payments posted back. The exact package is confirmed at the audit.' },
]

export const sourceById = (id: string) => sources.find((s) => s.id === id)!
