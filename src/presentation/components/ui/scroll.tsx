import { forwardRef, HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

type ScrollProps = HTMLAttributes<HTMLDivElement>

export const Scroll = forwardRef<HTMLDivElement, ScrollProps>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn('overflow-y-auto', className)} {...props} />
))

Scroll.displayName = 'Scroll'
