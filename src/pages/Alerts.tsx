import { Mail, MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Muted, PageHeader, SectionTitle } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { alertFeed } from '@/data/alerts'
import { ageLabel, roleLabel } from '@/data/demo'
import { jobById } from '@/data/jobs'
import type { AlertKind } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

const KIND: Record<AlertKind, { label: string; tone: 'bad' | 'warn' | 'neutral' }> = {
  behind: { label: 'Falling behind', tone: 'bad' },
  'stale-programme': { label: 'Programme not updated', tone: 'warn' },
  margin: { label: 'Margin drop', tone: 'bad' },
  hire: { label: 'Hire past off-hire', tone: 'warn' },
  'stale-pl': { label: 'P&L not updated', tone: 'warn' },
}

export function Alerts() {
  const { persona, rules, toggleRule } = useDemo()
  const enabledKinds = new Set(rules.filter((r) => r.enabled).map((r) => r.kind))
  const feed = alertFeed
    .filter((a) => persona.role === 'director' || a.to.includes(persona.role))
    .filter((a) => persona.role !== 'site' || persona.jobs?.includes(a.jobId))
    .filter((a) => persona.role !== 'qs' || persona.jobs?.includes(a.jobId) || a.kind === 'margin')
  return (
    <>
      <PageHeader
        title="Alerts"
        lede="What the system sends by email through Outlook and as Teams messages, so problems reach the right person without anyone opening a dashboard."
      />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionTitle aside={<Muted>{feed.length} sent in the last 3 weeks</Muted>}>{persona.role === 'director' ? 'Sent alerts' : `Sent to you, ${persona.name}`}</SectionTitle>
          <Card>
            <ul className="divide-y divide-border">
              {feed.map((a) => {
                const k = KIND[a.kind]
                const Icon = a.channel === 'Email' ? Mail : MessageSquare
                const paused = !enabledKinds.has(a.kind)
                return (
                  <li key={a.id} className={cn('px-5 py-4', paused && 'opacity-50')}>
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
                      <Badge variant={k.tone === 'bad' ? 'bad' : k.tone === 'warn' ? 'warn' : 'neutral'}>{k.label}</Badge>
                      <span className="inline-flex items-center gap-1">
                        <Icon className="size-3.5" /> {a.channel === 'Email' ? 'Email' : 'Teams message'}
                      </span>
                      <span>To {a.to.map((r) => roleLabel[r]).join(', ')}</span>
                      <span className="ml-auto tnum">{ageLabel(a.hoursAgo)}</span>
                    </div>
                    <Link to={`/jobs/${a.jobId}${a.kind === 'margin' || a.kind === 'stale-pl' ? '?tab=commercial' : a.kind === 'hire' ? (persona.role === 'site' ? '' : '?tab=hire') : ''}`} className="mt-1.5 block font-semibold hover:text-primary">
                      {a.title}
                    </Link>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-foreground">{a.body}</p>
                    <div className="mt-1 text-[12px] text-muted-foreground">{jobById(a.jobId).name}</div>
                  </li>
                )
              })}
            </ul>
          </Card>
        </section>
        <section>
          <SectionTitle>Alert rules</SectionTitle>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rule</TableHead>
                  <TableHead>Goes to</TableHead>
                  <TableHead className="text-right">On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="align-top">
                      <div className="font-semibold">{r.name}</div>
                      <div className="mt-0.5 text-[12.5px] text-muted-foreground">{r.threshold}</div>
                      <div className="mt-1 text-[12px] text-muted-foreground">By {r.channels.map((c) => (c === 'Teams' ? 'Teams' : 'email')).join(' and ')}</div>
                    </TableCell>
                    <TableCell className="align-top">
                      <div className="flex flex-wrap gap-1">
                        {r.to.map((t) => (
                          <Badge key={t} variant="neutral" className="font-medium">
                            {roleLabel[t]}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right align-top">
                      <Switch checked={r.enabled} onCheckedChange={() => toggleRule(r.id)} aria-label={`${r.name} on or off`} disabled={persona.role !== 'director'} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <p className="mt-2 text-[12px] text-muted-foreground">{persona.role === 'director' ? 'Thresholds and who receives each rule can be set per job. Changes here are for the demo only.' : 'Only the Director can change the rules.'}</p>
        </section>
      </div>
    </>
  )
}
