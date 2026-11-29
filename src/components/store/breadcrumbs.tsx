import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { absoluteUrl } from '@/lib/site-url';
import { cn } from '@/lib/utils';
import { JsonLd } from './json-ld';

export type Crumb = { label: string; href: string };

export function Breadcrumbs({
    items,
    className,
}: {
    items: Crumb[];
    className?: string;
}) {
    if (items.length === 0) {
        return null;
    }

    return (
        <>
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@type': 'BreadcrumbList',
                    itemListElement: items.map((item, index) => ({
                        '@type': 'ListItem',
                        position: index + 1,
                        name: item.label,
                        item: absoluteUrl(item.href),
                    })),
                }}
            />
            <nav aria-label="Breadcrumb" className={cn('min-w-0', className)}>
                <ol className="flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground sm:gap-2.5">
                    {items.map((item, index) => (
                        <Fragment key={`${item.label}-${index}`}>
                            {index > 0 && (
                                <li role="presentation" aria-hidden>
                                    <ChevronRight className="size-3.5" />
                                </li>
                            )}
                            <li className="inline-flex min-w-0 items-center">
                                {index < items.length - 1 ? (
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-foreground"
                                    >
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span
                                        aria-current="page"
                                        className="truncate font-normal text-foreground"
                                    >
                                        {item.label}
                                    </span>
                                )}
                            </li>
                        </Fragment>
                    ))}
                </ol>
            </nav>
        </>
    );
}
