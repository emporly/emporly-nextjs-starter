import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RatingStars({
    rating,
    count,
    size = 'sm',
    showValue = false,
    className,
}: {
    rating: number;
    count?: number;
    size?: 'xs' | 'sm' | 'md';
    showValue?: boolean;
    className?: string;
}) {
    const starSize = { xs: 'size-3', sm: 'size-3.5', md: 'size-4' }[size];
    const rounded = Math.round(rating * 2) / 2;

    return (
        <div className={cn('flex items-center gap-1.5', className)}>
            <div
                className="flex items-center gap-0.5"
                role="img"
                aria-label={`${rating.toFixed(1)} out of 5 stars`}
            >
                {[1, 2, 3, 4, 5].map((value) => {
                    const fill =
                        rounded >= value
                            ? 'full'
                            : rounded >= value - 0.5
                              ? 'half'
                              : 'none';

                    return (
                        <span key={value} className="relative inline-flex">
                            <Star
                                className={cn(
                                    starSize,
                                    'text-muted-foreground/40',
                                )}
                                aria-hidden
                            />
                            {fill !== 'none' && (
                                <span
                                    className={cn(
                                        'absolute inset-0 overflow-hidden',
                                        fill === 'half' && 'w-1/2',
                                    )}
                                >
                                    <Star
                                        className={cn(
                                            starSize,
                                            'fill-warning text-warning',
                                        )}
                                        aria-hidden
                                    />
                                </span>
                            )}
                        </span>
                    );
                })}
            </div>
            {showValue && (
                <span className="text-xs font-medium text-foreground tabular-nums">
                    {rating.toFixed(1)}
                </span>
            )}
            {count !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">
                    ({count})
                </span>
            )}
        </div>
    );
}
