import { forwardRef, OptionHTMLAttributes, SelectHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, children, ...props }, ref) => (
    <select
        ref={ref}
        className={cn(
            'flex h-10 w-full items-center rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            className,
        )}
        {...props}
    >
        {children}
    </select>
))

Select.displayName = 'Select'

type SelectOptionProps = OptionHTMLAttributes<HTMLOptionElement>

export const SelectOption = ({ children, ...props }: SelectOptionProps) => (
    <option {...props}>{children}</option>
)
