import { CalendarClock, FileSpreadsheet, HardHat, Mail, MessageSquare, ShieldAlert, TrendingDown, Truck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader, SectionTitle } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { alertFeed } from '@/data/alerts'
import { ageLabel, roleLabel } from '@/data/demo'
import { jobById } from '@/data/jobs'
import type { AlertKind } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state'

const KIND: Record<AlertKind, { icon: LucideIcon; tone: 'bad' | 'warn' }> = {
  behind: { icon: CalendarClock, tone: 'bad' },
  'stale-programme': { icon: CalendarClock, tone: 'warn' },
  margin: { icon: TrendingDown, tone: 'bad' },
  hire: { icon: Truck, tone: 'warn' },
  'stale-pl': { icon: FileSpreadsheet, tone: 'warn' },
  docs: { icon: ShieldAlert, tone: 'bad' },
  rams: { icon: HardHat, tone: 'warn' },
}

export function Alerts() {
  const { persona, rules, toggleRule } = useDemo()
  const feed = alertFeed
    .filter((a) => persona.role === 'director' || a.to.includes(persona.role))
    .filter((a) => persona.role !== 'site' || persona.jobs?.includes(a.jobId))
    .filter((a) => persona.role !== 'qs' || persona.jobs?.includes(a.jobId) || a.kind === 'margin')
  const canEdit = persona.role === 'director'
  return (
    <>
      <PageHeader title="Alerts" lede="Sent by email through Outlook and as Teams messages, so problems reach the right person without anyone opening the system." />
      <div className="grid items-start gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section>
          <SectionTitle aside={<span className="text-[13px] text-muted-foreground">Last 3 weeks</span>}>{persona.role === 'director' ? 'Sent' : 'Sent to you'}</SectionTitle>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-border">
              {feed.map((a) => {
                const k = KIND[a.kind]
                const Channel = a.channel === 'Email' ? Mail : MessageSquare
                const to = a.kind === 'margin' || a.kind === 'stale-pl' ? '?tab=commercial' : a.kind === 'hire' && persona.role !== 'site' ? '?tab=hire' : a.kind === 'rams' ? '?tab=safety' : ''
                return (
                  <li key={a.id}>
                    <Link to={a.kind === 'docs' ? '/subcontractors' : `/jobs/${a.jobId}${to}`} className="group flex gap-3.5 px-5 py-4 transition-colors hover:bg-[#f8f8fa]">
                      <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', k.tone === 'bad' ? 'bg-bad-tint text-bad' : 'bg-warn-tint text-warn')}>
                        <k.icon className="size-[18px]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[14.5px] font-semibold group-hover:text-primary">{a.title}</span>
                          <span className="tnum shrink-0 text-[12px] text-muted-foreground">{ageLabel(a.hoursAgo)}</span>
                        </div>
                        <p className="mt-0.5 text-[14px] leading-relaxed text-foreground/85">{a.body}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Channel className="size-3.5" /> {a.channel === 'Email' ? 'Email' : 'Teams'}
                          </span>
                          <span>To {a.to.map((r) => roleLabel[r]).join(' and ')}</span>
                          <span>{jobById(a.jobId).name}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
        </section>
        <section>
          <SectionTitle>Rules</SectionTitle>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-border">
              {rules.map((r) => (
                <li key={r.id} className="flex items-start gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14.5px] font-semibold">{r.name}</div>
                    <div className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{r.threshold}</div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {r.to.map((t) => (
                        <Badge key={t} variant="primary">
                          {roleLabel[t]}
                        </Badge>
                      ))}
                      <span className="text-[12px] text-muted-foreground">by {r.channels.map((c) => (c === 'Teams' ? 'Teams' : 'email')).join(' and ')}</span>
                    </div>
                  </div>
                  {canEdit ? (
                    <Switch checked={r.enabled} onCheckedChange={() => toggleRule(r.id)} aria-label={`${r.name} on or off`} className="mt-1" />
                  ) : (
                    <Badge variant={r.enabled ? 'ok' : 'neutral'} className="mt-0.5">
                      {r.enabled ? 'On' : 'Off'}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          </Card>
          <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">{canEdit ? 'Turning a rule off stops that alert going out to everyone it lists.' : 'Set by the Director.'}</p>
        </section>
      </div>
    </>
  )
}
