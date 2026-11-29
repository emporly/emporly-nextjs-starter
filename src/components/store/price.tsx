import type { Money } from '@emporly/emporly-js';
import { discountPercent, formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

const SIZES = {
    sm: { price: 'text-sm font-semibold', was: 'text-xs' },
    md: { price: 'text-base font-semibold', was: 'text-sm' },
    lg: { price: 'text-2xl font-semibold sm:text-3xl', was: 'text-base' },
};

export function Price({
    money,
    compareAt = null,
    from = false,
    per = null,
    locale = 'en',
    size = 'md',
    showDiscount = false,
    className,
}: {
    money: Money;
    compareAt?: Money | null;
    from?: boolean;
    per?: string | null;
    locale?: string;
    size?: keyof typeof SIZES;
    showDiscount?: boolean;
    className?: string;
}) {
    const discount = discountPercent(money.amount, compareAt?.amount);

    return (
        <div
            className={cn(
                'flex flex-wrap items-baseline gap-x-2 gap-y-0.5',
                className,
            )}
        >
            <span
                className={cn(
                    'text-foreground tabular-nums',
                    SIZES[size].price,
                    discount !== null && 'text-sale',
                )}
            >
                {from && (
                    <span className="mr-1 text-[0.8em] font-normal text-muted-foreground">
                        From
                    </span>
                )}
                {formatMoney(money.amount, money.currency, locale)}
                {per && (
                    <span className="ml-1 text-[0.8em] font-normal text-muted-foreground">
                        / {per}
                    </span>
                )}
            </span>
            {discount !== null && compareAt && (
                <span
                    className={cn(
                        'text-muted-foreground tabular-nums line-through',
                        SIZES[size].was,
                    )}
                >
                    <span className="sr-only">Was </span>
                    {formatMoney(compareAt.amount, compareAt.currency, locale)}
                </span>
            )}
            {showDiscount && discount !== null && (
                <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-highlight-foreground">
                    -{discount}%
                </span>
            )}
        </div>
    );
}
