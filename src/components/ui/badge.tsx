import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] font-semibold', {
  variants: {
    variant: {
      ok: 'bg-ok text-white',
      warn: 'bg-warn text-white',
      bad: 'bg-bad text-white',
      primary: 'bg-primary text-white',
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
