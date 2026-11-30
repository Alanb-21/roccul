import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none', {
  variants: {
    variant: {
      ok: 'bg-ok-tint text-ok',
      warn: 'bg-warn-tint text-warn',
      bad: 'bg-bad-tint text-bad',
      primary: 'bg-primary-tint text-primary',
      neutral: 'bg-muted text-foreground',
      outline: 'border border-border text-foreground',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

function Badge({ className, variant, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
