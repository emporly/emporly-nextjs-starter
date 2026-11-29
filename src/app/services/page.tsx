import { Search, SearchX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { Container } from '@/components/store/container';
import { FilterGroups } from '@/components/store/listing/filter-groups';
import { MobileFilters } from '@/components/store/listing/mobile-filters';
import { ListPagination } from '@/components/store/list-pagination';
import {
    activeFilterCount,
    listingHref,
    parseListingParams,
    type SearchParams,
} from '@/components/store/listing/query';
import { SortSelect } from '@/components/store/listing/sort-select';
import { ServiceGrid } from '@/components/store/service-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SORTS = {
    newest: 'Newest',
    price_asc: 'Price: low to high',
    price_desc: 'Price: high to low',
} as const;

type ServiceSort = keyof typeof SORTS;

const BASE_PATH = '/services';

export async function generateMetadata({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
    const ctx = await createServerEmporly();
    const [defaults, sp] = await Promise.all([
        ctx.api.store.seo(),
        searchParams,
    ]);
    const meta = buildPageMetadata({
        defaults,
        fallbackTitle: 'Services',
        path: BASE_PATH,
    });

    return Object.keys(sp).length > 0
        ? { ...meta, robots: { index: false, follow: true } }
        : meta;
}

export default async function ServicesPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    const ctx = await createServerEmporly();
    const params = parseListingParams(await searchParams, Object.keys(SORTS));
    const services = await ctx.api.services.list({
        search: params.search,
        category: params.category,
        min_price: params.min_price,
        max_price: params.max_price,
        sort: params.sort as ServiceSort | undefined,
        with_facets: true,
        page: params.page,
        per_page: 24,
    });
    const { data, meta } = services;
    const sort = params.sort ?? 'newest';
    const sortOptions = Object.entries(SORTS).map(([value, label]) => ({
        value,
        label,
        href: listingHref(BASE_PATH, params, { sort: value }),
    }));
    const activeCount = activeFilterCount(params) + (params.category ? 1 : 0);
    const clearHref = listingHref(BASE_PATH, {
        search: params.search,
        sort: params.sort,
        brand: [],
        attr: [],
        on_sale: false,
        page: 1,
    });
    const categoryHref = (slug: string) =>
        listingHref(BASE_PATH, params, {
            category: params.category === slug ? undefined : slug,
        });
    const groups = (idPrefix: string) => (
        <FilterGroups
            basePath={BASE_PATH}
            params={params}
            facets={meta.facets}
            locale={ctx.locale}
            idPrefix={idPrefix}
            categoryHref={categoryHref}
            currentCategory={params.category ?? null}
            deals={false}
            ratings={false}
        />
    );
    const searchForm = (className: string) => (
        <form
            role="search"
            action={BASE_PATH}
            method="get"
            className={className}
        >
            {params.category && (
                <input type="hidden" name="category" value={params.category} />
            )}
            <label htmlFor="services-search" className="sr-only">
                Search services
            </label>
            <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    id="services-search"
                    type="search"
                    name="search"
                    defaultValue={params.search ?? ''}
                    placeholder="Search services"
                    className="pl-9"
                />
            </div>
            <Button type="submit" variant="outline">
                Search
            </Button>
        </form>
    );

    return (
        <Container className="py-6 sm:py-8">
            <Breadcrumbs
                items={[
                    { label: 'Home', href: '/' },
                    { label: 'Services', href: BASE_PATH },
                ]}
                className="mb-4"
            />

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                    <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                        Services
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {meta.total === 1
                            ? '1 service'
                            : `${meta.total} services`}
                    </p>
                </div>
                {searchForm('flex w-full gap-2 sm:w-80')}
            </div>

            <div className="flex gap-8">
                <aside
                    aria-label="Filters"
                    className="hidden w-64 shrink-0 lg:block"
                >
                    <div className="sticky top-40 max-h-[calc(100dvh-11rem)] overflow-y-auto pr-3">
                        {groups('sidebar')}
                    </div>
                </aside>

                <div className="min-w-0 flex-1">
                    <div className="mb-4 flex items-center justify-between gap-2 lg:hidden">
                        <MobileFilters
                            activeCount={activeCount}
                            total={meta.total}
                            clearHref={clearHref}
                        >
                            {groups('drawer')}
                        </MobileFilters>
                        <SortSelect
                            value={sort}
                            options={sortOptions}
                            className="h-9 w-auto max-w-[60%]"
                        />
                    </div>

                    <div className="mb-4 hidden items-center justify-between gap-3 lg:flex">
                        <div className="min-w-0 text-sm">
                            {activeCount > 0 && (
                                <Link
                                    href={clearHref}
                                    className="font-medium text-primary hover:underline"
                                >
                                    Clear {activeCount}{' '}
                                    {activeCount === 1 ? 'filter' : 'filters'}
                                </Link>
                            )}
                        </div>
                        <SortSelect
                            value={sort}
                            options={sortOptions}
                            className="w-56 shrink-0"
                        />
                    </div>

                    {data.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
                            <SearchX className="size-8 text-muted-foreground" />
                            <div>
                                <p className="font-medium">No services match</p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Try a different search or clear the filters.
                                </p>
                            </div>
                            <Button asChild variant="outline">
                                <Link href={clearHref}>Clear filters</Link>
                            </Button>
                        </div>
                    ) : (
                        <ServiceGrid
                            services={data}
                            className="lg:grid-cols-3 xl:grid-cols-4"
                        />
                    )}

                    <div className="mt-8">
                        <ListPagination
                            currentPage={meta.current_page}
                            lastPage={meta.last_page}
                            total={meta.total}
                            itemLabel={
                                meta.total === 1 ? 'service' : 'services'
                            }
                            hrefFor={(page) =>
                                listingHref(BASE_PATH, params, { page })
                            }
                        />
                    </div>
                </div>
            </div>
        </Container>
    );
}
