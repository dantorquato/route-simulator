import { type VariantProps } from 'class-variance-authority'
import { ReactNode, useMemo } from 'react'

import { cn } from '@/lib/utils/cn'
import { textVariants } from '@/lib/variants'

interface TextProps extends VariantProps<typeof textVariants> {
    children?: ReactNode
    text?: string | number | null
    className?: string
    bold?: boolean
    marginBottom?: number
    marginTop?: number
}

export function Text({
    children,
    text,
    className,
    variant = 'default',
    size = 'medium',
    weight = 'normal',
    bold,
    marginBottom,
    marginTop,
}: TextProps) {
    const value = useMemo(() => {
        if (typeof text === 'number') return text.toString()
        if (typeof children === 'number') return children.toString()
        return text || children
    }, [children, text])

    if (!value) return null

    const marginStyles = cn(marginBottom && `mb-${marginBottom}`, marginTop && `mt-${marginTop}`)

    return (
        <span
            className={cn(
                textVariants({
                    variant,
                    size,
                    weight: bold ? 'bold' : weight,
                }),
                marginStyles,
                className,
            )}
        >
            {value}
        </span>
    )
}
