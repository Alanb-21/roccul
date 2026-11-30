import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { ageLabel } from '@/data/demo'
import type { Flag } from '@/lib/calc'
import { cn } from '@/lib/utils'

export type SourceName = 'Procore' | 'Procore daily log' | 'QS P&L' | 'Microsoft Project' | 'Hire records' | 'Procore and QS P&Ls'

/** Where a figure came from and how old it is. The dot turns red once the source is out of date. */
export function Fresh({ source, hoursAgo, stale, className }: { source: SourceName; hoursAgo: number; stale?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12px] leading-tight', stale ? 'font-semibold text-bad' : 'text-muted-foreground', className)}>
      <span className={cn('size-1.5 shrink-0 rounded-full', stale ? 'bg-bad' : 'bg-ok')} aria-hidden />
      <span>
        {source}, {ageLabel(hoursAgo)}
      </span>
    </span>
  )
}

export function FlagBadge({ flag }: { flag: Flag }) {
  return (
    <Badge variant={flag === 'Behind' ? 'bad' : flag === 'At risk' ? 'warn' : 'ok'}>
      <span className={cn('size-1.5 rounded-full', flag === 'Behind' ? 'bg-bad' : flag === 'At risk' ? 'bg-warn' : 'bg-ok')} />
      {flag}
    </Badge>
  )
}

export function Variance({ days, className }: { days: number; className?: string }) {
  if (days === 0) return <span className={cn('font-semibold text-foreground', className)}>On time</span>
  const behind = days < 0
  return (
    <span className={cn('font-semibold tnum', behind ? 'text-bad' : 'text-ok', className)}>
      {Math.abs(days)} {Math.abs(days) === 1 ? 'day' : 'days'} {behind ? 'behind' : 'ahead'}
    </span>
  )
}

export function StageTag({ children }: { children: ReactNode }) {
  return <Badge variant="neutral">{children}</Badge>
}

export function PageHeader({ title, lede, eyebrow, actions }: { title: ReactNode; lede?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-[13px] font-medium text-muted-foreground">{eyebrow}</div>}
        <h1 className="text-[26px] font-bold leading-tight tracking-tight sm:text-[32px]">{title}</h1>
        {lede && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{lede}</p>}
      </div>
      {actions}
    </div>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
  fresh,
  to,
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  detail?: ReactNode
  tone?: 'bad' | 'warn' | 'ok' | 'primary'
  fresh?: ReactNode
  to?: string
}) {
  const body = (
    <>
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-xl',
            tone === 'bad' && 'bg-bad-tint text-bad',
            tone === 'warn' && 'bg-warn-tint text-warn',
            tone === 'ok' && 'bg-ok-tint text-ok',
            (!tone || tone === 'primary') && 'bg-primary-tint text-primary',
          )}
        >
          <Icon className="size-[18px]" />
        </span>
        <span className="text-[13.5px] font-medium text-muted-foreground">{label}</span>
        {to && <ChevronRight className="ml-auto size-4 text-subtle transition-transform group-hover:translate-x-0.5" />}
      </div>
      <div className="tnum mt-3 text-[30px] font-bold leading-none tracking-tight sm:text-[34px]">{value}</div>
      {detail && <div className="mt-2 text-[13.5px] leading-snug text-foreground">{detail}</div>}
      {fresh && <div className="mt-3">{fresh}</div>}
    </>
  )
  const cls = 'group flex flex-col rounded-2xl bg-background p-5 shadow-[var(--shadow-card)]'
  return to ? (
    <Link to={to} className={cn(cls, 'transition-shadow hover:shadow-[var(--shadow-lift)]')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

export function Notice({ tone = 'warn', icon: Icon, title, children }: { tone?: 'warn' | 'bad' | 'info'; icon?: LucideIcon; title: ReactNode; children?: ReactNode }) {
  return (
    <div role="status" className={cn('flex gap-3 rounded-2xl px-4 py-3.5', tone === 'bad' && 'bg-bad-tint', tone === 'warn' && 'bg-warn-tint', tone === 'info' && 'bg-primary-tint')}>
      {Icon && <Icon className={cn('mt-0.5 size-5 shrink-0', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn', tone === 'info' && 'text-primary')} />}
      <div>
        <div className={cn('text-[14.5px] font-semibold', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn', tone === 'info' && 'text-primary')}>{title}</div>
        {children && <div className="mt-0.5 text-[14px] leading-relaxed text-foreground">{children}</div>}
      </div>
    </div>
  )
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
      <h2 className="text-[18px] font-bold tracking-tight">{children}</h2>
      {aside}
    </div>
  )
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('text-[13px] text-muted-foreground', className)}>{children}</span>
}

export function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('grid size-8 shrink-0 place-items-center rounded-full bg-primary-tint text-[12px] font-bold text-primary', className)}>
      {name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)}
    </span>
  )
}
