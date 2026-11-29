import type {
    CategoryNode,
    Paginated,
    ProductCard as ProductCardModel,
    ProductFacets,
} from '@emporly/emporly-js';
import { SearchX } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, type Crumb } from './breadcrumbs';
import { Container } from './container';
import { FilterGroups } from './listing/filter-groups';
import { MobileFilters } from './listing/mobile-filters';
import { ListPagination } from './list-pagination';
import {
    activeFilterCount,
    listingHref,
    type ListingParams,
} from './listing/query';
import { SortSelect } from './listing/sort-select';
import { ProductGrid } from './product-grid';

export const PRODUCT_SORTS = {
    newest: 'Newest',
    best_selling: 'Best selling',
    top_rated: 'Top rated',
    price_asc: 'Price: low to high',
    price_desc: 'Price: high to low',
} as const;

export type ProductSort = keyof typeof PRODUCT_SORTS;

export function ProductListing({
    basePath,
    title,
    description,
    header,
    breadcrumbs,
    subcategories = [],
    products,
    params,
    sorts,
    defaultSort,
    locale,
    currentCategory = null,
}: {
    basePath: string;
    title: string;
    description?: string | null;
    header?: ReactNode;
    breadcrumbs: Crumb[];
    subcategories?: CategoryNode[];
    products: Paginated<
        ProductCardModel,
        { facets?: ProductFacets } & {
            current_page: number;
            last_page: number;
            total: number;
        }
    >;
    params: ListingParams;
    sorts: Record<string, string>;
    defaultSort: string;
    locale: string;
    currentCategory?: string | null;
}) {
    const { data, meta } = products;
    const countLabel =
        meta.total === 1 ? '1 product' : `${meta.total} products`;
    const sort = params.sort ?? defaultSort;
    const sortOptions = Object.entries(sorts).map(([value, label]) => ({
        value,
        label,
        href: listingHref(basePath, params, { sort: value }),
    }));
    const clearHref = listingHref(basePath, {
        search: params.search,
        sort: params.sort,
        brand: [],
        attr: [],
        on_sale: false,
        page: 1,
    });
    const activeCount = activeFilterCount(params);
    const groups = (idPrefix: string) => (
        <FilterGroups
            basePath={basePath}
            params={params}
            facets={meta.facets}
            locale={locale}
            idPrefix={idPrefix}
            categoryHref={(slug) => `/categories/${slug}`}
            currentCategory={currentCategory}
        />
    );

    return (
        <Container className="py-6 sm:py-8">
            <Breadcrumbs items={breadcrumbs} className="mb-4" />

            {header ?? (
                <div className="mb-6">
                    <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {params.search
                            ? `${countLabel} for "${params.search}"`
                            : countLabel}
                    </p>
                    {description && (
                        <p className="mt-3 max-w-3xl text-sm whitespace-pre-line text-foreground/80 sm:text-base">
                            {description}
                        </p>
                    )}
                </div>
            )}

            {subcategories.length > 0 && (
                <nav
                    aria-label="Subcategories"
                    className="-mx-4 mb-6 flex scrollbar-none gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
                >
                    {subcategories.map((child) => (
                        <Link
                            key={child.id}
                            href={`/categories/${child.slug}`}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-background px-4 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-brand-soft hover:text-primary"
                        >
                            {child.name}
                            <span className="text-xs text-muted-foreground tabular-nums">
                                {child.count}
                            </span>
                        </Link>
                    ))}
                </nav>
            )}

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
                        <div className="min-w-0 text-sm text-muted-foreground">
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
                                <p className="font-medium">No products match</p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Try a different search or clear the filters.
                                </p>
                            </div>
                            <Button asChild variant="outline">
                                <Link href={clearHref}>Clear filters</Link>
                            </Button>
                        </div>
                    ) : (
                        <ProductGrid products={data} columns="narrow" />
                    )}

                    <div className="mt-8">
                        <ListPagination
                            currentPage={meta.current_page}
                            lastPage={meta.last_page}
                            total={meta.total}
                            itemLabel={
                                meta.total === 1 ? 'product' : 'products'
                            }
                            hrefFor={(page) =>
                                listingHref(basePath, params, { page })
                            }
                        />
                    </div>
                </div>
            </div>
        </Container>
    );
}
