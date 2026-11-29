import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
    {
        variants: {
            variant: {
                default: 'border-transparent bg-brand text-brand-foreground',
                secondary:
                    'border-transparent bg-secondary text-secondary-foreground',
                outline: 'border-border text-foreground',
                sale: 'border-transparent bg-sale text-sale-foreground',
                highlight:
                    'border-transparent bg-highlight-soft text-highlight-text',
                destructive:
                    'border-transparent bg-destructive text-destructive-foreground',
            },
        },
        defaultVariants: {
            variant: 'secondary',
        },
    },
);

export type BadgeProps = React.ComponentProps<'span'> &
    VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <span
            className={cn(badgeVariants({ variant, className }))}
            {...props}
        />
    );
}
