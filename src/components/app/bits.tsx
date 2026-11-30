import { Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { ageLabel } from '@/data/demo'
import type { Flag } from '@/lib/calc'
import { cn } from '@/lib/utils'

export type SourceName = 'Procore' | 'Procore daily log' | 'QS P&L' | 'Microsoft Project' | 'Hire records' | 'Procore and QS P&Ls'

/** Small tag that says where a figure came from and how old it is. */
export function SourceTag({ source, hoursAgo, className, stale }: { source: SourceName; hoursAgo: number; className?: string; stale?: boolean }) {
  const age = ageLabel(hoursAgo)
  const isDate = !/ago|yesterday/.test(age)
  return (
    <span className={cn('inline-flex items-start gap-1 text-left text-[11.5px] leading-snug', stale ? 'font-medium text-bad' : 'text-muted-foreground', className)}>
      <Clock className="mt-[2px] size-3 shrink-0" aria-hidden />
      From {source}, updated {isDate ? age : age}
    </span>
  )
}

export function FlagBadge({ flag }: { flag: Flag }) {
  return <Badge variant={flag === 'Behind' ? 'bad' : flag === 'At risk' ? 'warn' : 'ok'}>{flag}</Badge>
}

export function Variance({ days, className }: { days: number; className?: string }) {
  if (days === 0) return <span className={cn('text-foreground', className)}>On time</span>
  const behind = days < 0
  return (
    <span className={cn('font-semibold tnum', behind ? 'text-bad' : 'text-ok', className)}>
      {Math.abs(days)} {Math.abs(days) === 1 ? 'day' : 'days'} {behind ? 'behind' : 'ahead'}
    </span>
  )
}

export function StageTag({ children }: { children: ReactNode }) {
  return <Badge variant="neutral" className="font-medium">{children}</Badge>
}

export function PageHeader({ title, lede, actions, eyebrow }: { title: string; lede?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{eyebrow}</div>}
        <h1 className="text-[24px] font-semibold leading-tight sm:text-[28px]">{title}</h1>
        {lede && <p className="mt-1.5 max-w-3xl text-[14px] text-muted-foreground">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatTile({ label, value, detail, tone, source }: { label: string; value: ReactNode; detail?: ReactNode; tone?: 'bad' | 'warn' | 'ok'; source?: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1 border border-border bg-background px-5 py-4', tone === 'bad' && 'border-l-4 border-l-bad', tone === 'warn' && 'border-l-4 border-l-warn', tone === 'ok' && 'border-l-4 border-l-ok')}>
      <div className="text-[13px] font-medium text-muted-foreground">{label}</div>
      <div className="tnum text-[26px] font-semibold leading-tight sm:text-[30px]">{value}</div>
      {detail && <div className="text-[13px] text-foreground">{detail}</div>}
      {source && <div className="mt-1">{source}</div>}
    </div>
  )
}

export function Notice({ tone = 'warn', title, children, action }: { tone?: 'warn' | 'bad' | 'info'; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 border-l-4 px-4 py-3',
        tone === 'bad' && 'border-l-bad bg-bad-tint',
        tone === 'warn' && 'border-l-warn bg-warn-tint',
        tone === 'info' && 'border-l-primary bg-primary-tint',
      )}
    >
      <div>
        <div className={cn('text-[14px] font-semibold', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn', tone === 'info' && 'text-primary')}>{title}</div>
        {children && <div className="mt-0.5 text-[13px] text-foreground">{children}</div>}
      </div>
      {action}
    </div>
  )
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-[16px] font-semibold">{children}</h2>
      {aside}
    </div>
  )
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('text-[12.5px] text-muted-foreground', className)}>{children}</span>
}
