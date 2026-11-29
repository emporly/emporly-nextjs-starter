import type { PolicySummary } from '@emporly/emporly-js';
import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Breadcrumbs } from './breadcrumbs';
import { Container } from './container';

const linkClass = (active: boolean) =>
    cn(
        'block rounded-md px-3 py-2 text-sm transition-colors',
        active
            ? 'bg-brand-soft font-medium text-primary'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    );

export function ContentPage({
    title,
    html,
    path,
    updatedAt = null,
    policies,
    locale,
}: {
    title: string;
    html: string;
    path: string;
    updatedAt?: string | null;
    policies: PolicySummary[];
    locale: string;
}) {
    return (
        <Container className="py-8 sm:py-12">
            <Breadcrumbs
                className="mb-6"
                items={[
                    { label: 'Home', href: '/' },
                    { label: title, href: path },
                ]}
            />

            <div
                className={cn(
                    'grid gap-10',
                    policies.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_16rem]',
                )}
            >
                <article className="max-w-3xl min-w-0">
                    <header className="mb-8 space-y-2 border-b pb-6">
                        <h1 className="font-heading text-3xl font-semibold break-words sm:text-4xl">
                            {title}
                        </h1>
                        {updatedAt && (
                            <p className="text-sm text-muted-foreground">
                                Last updated {formatDate(updatedAt, locale)}
                            </p>
                        )}
                    </header>

                    <div
                        className="prose max-w-none break-words dark:prose-invert"
                        dangerouslySetInnerHTML={{ __html: html }}
                    />
                </article>

                {policies.length > 0 && (
                    <aside className="hidden lg:block">
                        <nav
                            aria-label="Store information"
                            className="sticky top-40 space-y-1 rounded-xl border bg-card p-4"
                        >
                            <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                Policies
                            </p>
                            {policies.map((policy) => {
                                const href = `/policies/${policy.type}`;
                                const active = href === path;

                                return (
                                    <Link
                                        key={policy.type}
                                        href={href}
                                        className={linkClass(active)}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                    >
                                        {policy.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </aside>
                )}
            </div>
        </Container>
    );
}
