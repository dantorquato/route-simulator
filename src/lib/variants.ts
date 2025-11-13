import { cva } from 'class-variance-authority'

export const textVariants = cva('', {
    variants: {
        variant: {
            default: 'text-foreground',
            primary: 'text-primary',
            secondary: 'text-muted-foreground',
            danger: 'text-destructive',
        },
        size: {
            small: 'text-xs',
            medium: 'text-sm',
            large: 'text-base',
            xl: 'text-lg',
        },
        weight: {
            normal: 'font-normal',
            medium: 'font-medium',
            bold: 'font-bold',
        },
    },
    defaultVariants: {
        variant: 'default',
        size: 'medium',
        weight: 'normal',
    },
})

export const containerVariants = cva('rounded-lg transition-colors', {
    variants: {
        variant: {
            default: 'bg-card border border-border',
            ghost: 'bg-transparent',
            muted: 'bg-muted',
        },
        padding: {
            none: 'p-0',
            sm: 'p-2',
            md: 'p-4',
            lg: 'p-6',
        },
    },
    defaultVariants: {
        variant: 'default',
        padding: 'md',
    },
})

export const tabVariants = cva(
    'flex-1 py-3 px-4 text-center cursor-pointer transition-all font-medium text-sm',
    {
        variants: {
            selected: {
                true: 'bg-primary text-primary-foreground',
                false: 'bg-muted text-muted-foreground hover:bg-muted/80',
            },
        },
        defaultVariants: {
            selected: false,
        },
    },
)

export const orderItemVariants = cva(
    'p-4 rounded-lg border-2 mb-2 cursor-pointer hover:bg-accent/50 transition-colors',
    {
        variants: {
            priority: {
                true: 'border-destructive bg-destructive/10',
                false: 'border-border bg-card',
            },
            selected: {
                true: 'ring-2 ring-ring',
                false: '',
            },
        },
        defaultVariants: {
            priority: false,
            selected: false,
        },
    },
)

export const linkVariants = cva('text-sm cursor-pointer hover:underline transition-colors', {
    variants: {
        variant: {
            default: 'text-primary hover:text-primary/80',
            danger: 'text-destructive hover:text-destructive/80',
            muted: 'text-muted-foreground hover:text-foreground',
        },
    },
    defaultVariants: {
        variant: 'default',
    },
})
