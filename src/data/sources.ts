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
  { id: 'procore', name: 'Procore', reads: 'Programme and daily logs', how: 'Read only, every 15 minutes', connected: true, syncedHoursAgo: 0.2, detail: '7 live projects. 214 daily log entries this month, each checked for delay words such as behind, late, short of labour and waiting on.' },
  { id: 'msproject', name: 'Microsoft Project', reads: 'Master programmes', how: 'Read from the .mpp files on SharePoint', connected: true, syncedHoursAgo: 1, detail: '7 master programmes. Baseline dates are compared with the Procore programme and daily logs.' },
  { id: 'sharepoint', name: 'SharePoint and Excel', reads: 'QS P&Ls', how: 'Reads each P&L workbook when it is saved', connected: true, syncedHoursAgo: 0.4, detail: '7 P&L workbooks. Figures are as current as the last save by the QS, and every figure shows that date.' },
  { id: 'outlook', name: 'Outlook and Teams', reads: 'Alerts', how: 'Sends alerts by email and Teams message', connected: true, syncedHoursAgo: 2, detail: '42 alerts sent this month to the Director, QSs and site managers.' },
  { id: 'hire', name: 'Hire records', reads: 'Equipment on hire', how: 'Spreadsheet import of supplier statements', connected: true, syncedHoursAgo: 3, detail: 'HSS Hire, Speedy Hire and Liffey Plant Hire statements imported each morning. 16 items on hire.' },
  { id: 'realsafe', name: 'RealSafe', reads: 'Health and safety', how: 'Stays as it is today', connected: false, detail: 'Not connected. To be checked in the audit.' },
]

export const sourceById = (id: string) => sources.find((s) => s.id === id)!
