import { CheckCircle2, CircleDashed } from 'lucide-react'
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
        lede="Roccul keeps the tools it uses today. The system reads from them and sends alerts out through them. Nothing is re-keyed, and every figure shows which source it came from and how old it is."
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((s) => (
          <Card key={s.id} className={cn('flex flex-col', !s.connected && 'border-dashed bg-muted/40')}>
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="text-[16px] font-semibold">{s.name}</div>
                <div className="text-[13px] text-muted-foreground">{s.reads}</div>
              </div>
              {s.connected ? (
                <Badge variant="ok" className="gap-1">
                  <CheckCircle2 className="size-3" /> Connected
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <CircleDashed className="size-3" /> Not connected
                </Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2 px-5 py-4 text-[13.5px]">
              <p className="leading-relaxed">{s.detail}</p>
              <div className="mt-auto pt-2 text-[12.5px] text-muted-foreground">
                {s.how}
                {s.syncedHoursAgo !== undefined && <>. Last read {ageLabel(s.syncedHoursAgo)}.</>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
