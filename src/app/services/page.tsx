import { Sparkles, Star } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Price } from '@/components/store/price';
import { Badge } from '@/components/ui/badge';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    try {
        const ctx = await createServerEmporly();
        const defaults = await ctx.api.store.seo();

        return buildPageMetadata({
            defaults,
            fallbackTitle: 'Services',
            path: '/services',
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Services' };
    }
}

export default async function ServicesPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const ctx = await createServerEmporly();
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;
    const search = typeof sp.search === 'string' ? sp.search : undefined;
    const category = typeof sp.category === 'string' ? sp.category : undefined;
    const sort =
        typeof sp.sort === 'string'
            ? (sp.sort as 'newest' | 'price_asc' | 'price_desc')
            : 'newest';

    const services = await ctx.api.services.list({
        search,
        category,
        sort,
        with_facets: true,
        page,
        per_page: 24,
    });

    return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        Services
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {services.meta.total} subscriptions and services
                    </p>
                </div>

                <form
                    action="/services"
                    method="get"
                    className="flex flex-wrap gap-2"
                >
                    <input
                        type="search"
                        name="search"
                        defaultValue={search ?? ''}
                        placeholder="Search services..."
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    />
                    <select
                        name="sort"
                        defaultValue={sort}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="newest">Newest</option>
                        <option value="price_asc">Price: Low to high</option>
                        <option value="price_desc">Price: High to low</option>
                    </select>
                    <button
                        type="submit"
                        className="h-9 rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground"
                    >
                        Apply
                    </button>
                </form>
            </div>

            {services.data.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
                    No services available yet.
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {services.data.map((service) => (
                        <Link
                            key={service.id}
                            href={`/services/${service.slug}`}
                            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                                {service.cover_image ? (
                                    <img
                                        src={service.cover_image}
                                        alt={service.name}
                                        className="size-full object-cover transition-transform group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center text-muted-foreground">
                                        <Sparkles className="size-10 opacity-40" />
                                    </div>
                                )}
                                <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                                    {service.free_trial && (
                                        <Badge variant="highlight">
                                            Free trial
                                        </Badge>
                                    )}
                                    {service.is_new && (
                                        <Badge variant="default">New</Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col gap-2 p-4">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{service.seller.name}</span>
                                    {service.rating !== null && (
                                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                            <Star className="size-3.5 fill-highlight text-highlight" />
                                            {service.rating.toFixed(1)}
                                        </span>
                                    )}
                                </div>
                                <h2 className="font-semibold group-hover:underline">
                                    {service.name}
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    {service.plan_count} plan
                                    {service.plan_count === 1 ? '' : 's'}
                                </p>
                                {service.price && (
                                    <div className="mt-auto pt-2">
                                        <Price
                                            money={service.price}
                                            from={service.price_from}
                                            per={service.per_label}
                                            locale={ctx.locale}
                                            size="sm"
                                        />
                                    </div>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
