import { Check } from 'lucide-react'
import { PageHeader } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ageLabel } from '@/data/demo'
import { sources } from '@/data/sources'
import { cn } from '@/lib/utils'

export function Sources() {
  return (
    <>
      <PageHeader
        title="Data sources"
        lede="Roccul keeps the tools it uses today. Figures are read from them and alerts go out through them, so nothing is typed in twice."
      />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((s) => (
          <Card key={s.id} className={cn('flex flex-col p-5', !s.connected && 'bg-transparent shadow-none ring-1 ring-border ring-inset')}>
            <div className="flex items-start gap-3">
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl text-[15px] font-bold', s.connected ? 'bg-primary-tint text-primary' : 'bg-muted text-muted-foreground')}>
                {s.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-semibold">{s.name}</div>
                <div className="text-[13px] text-muted-foreground">{s.reads}</div>
              </div>
              {s.connected ? (
                <Badge variant="ok">
                  <Check className="size-3" /> Connected
                </Badge>
              ) : (
                <Badge variant="neutral">Not connected</Badge>
              )}
            </div>
            <p className="mt-4 text-[14px] leading-relaxed">{s.detail}</p>
            <div className="mt-auto pt-4 text-[12.5px] text-muted-foreground">
              {s.how}
              {s.syncedHoursAgo !== undefined && <>. Last read {ageLabel(s.syncedHoursAgo)}.</>}
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
