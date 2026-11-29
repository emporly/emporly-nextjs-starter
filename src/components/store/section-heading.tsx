import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SectionHeading({
    title,
    description,
    href,
    linkLabel = 'View all',
    action,
    id,
    className,
}: {
    title: string;
    description?: string | null;
    href?: string | null;
    linkLabel?: string;
    action?: ReactNode;
    id?: string;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'mb-4 flex items-end justify-between gap-4 sm:mb-6',
                className,
            )}
        >
            <div className="min-w-0">
                <h2
                    id={id}
                    className="truncate text-xl font-semibold tracking-tight sm:text-2xl"
                    title={title}
                >
                    {title}
                </h2>
                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {action}
                {href && (
                    <Link
                        href={href}
                        className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                        {linkLabel}
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                )}
            </div>
        </div>
    );
}
