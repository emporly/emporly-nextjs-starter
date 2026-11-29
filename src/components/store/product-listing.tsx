import type {
    Paginated,
    ProductCard as ProductCardModel,
    ProductsListMeta,
} from '@emporly/emporly-js';
import Link from 'next/link';
import { ProductCard } from './product-card';

export function ProductListing({
    basePath,
    title,
    description,
    products,
    locale,
    currentParams,
}: {
    basePath: string;
    title: string;
    description?: string | null;
    products: Paginated<ProductCardModel, ProductsListMeta>;
    locale: string;
    currentParams: {
        search?: string;
        sort?: string;
        brand?: number[];
        attr?: number[];
        min_price?: string;
        max_price?: string;
        on_sale?: boolean;
        page?: number;
    };
}) {
    const facets = products.meta.facets;

    function buildHref(
        overrides: Partial<typeof currentParams> & { page?: number },
    ) {
        const merged = { ...currentParams, ...overrides };
        const sp = new URLSearchParams();

        if (merged.search) {
            sp.set('search', merged.search);
        }

        if (merged.sort) {
            sp.set('sort', merged.sort);
        }

        if (merged.min_price) {
            sp.set('min_price', merged.min_price);
        }

        if (merged.max_price) {
            sp.set('max_price', merged.max_price);
        }

        if (merged.on_sale) {
            sp.set('on_sale', '1');
        }

        if (merged.brand && merged.brand.length > 0) {
            sp.set('brand', merged.brand.join(','));
        }

        if (merged.attr && merged.attr.length > 0) {
            for (const val of merged.attr) {
                sp.append('attr[]', String(val));
            }
        }

        if (merged.page && merged.page > 1) {
            sp.set('page', String(merged.page));
        }

        const qs = sp.toString();

        return qs ? `${basePath}?${qs}` : basePath;
    }

    function toggleBrand(id: number) {
        const existing = currentParams.brand ?? [];
        const next = existing.includes(id)
            ? existing.filter((x) => x !== id)
            : [...existing, id];

        return buildHref({ brand: next, page: 1 });
    }

    function toggleAttr(id: number) {
        const existing = currentParams.attr ?? [];
        const next = existing.includes(id)
            ? existing.filter((x) => x !== id)
            : [...existing, id];

        return buildHref({ attr: next, page: 1 });
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                        {products.meta.total} products
                    </p>
                </div>

                <form
                    action={basePath}
                    method="get"
                    className="flex flex-wrap items-center gap-2"
                >
                    <input
                        type="search"
                        name="search"
                        defaultValue={currentParams.search ?? ''}
                        placeholder="Filter by keyword..."
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    />
                    <select
                        name="sort"
                        defaultValue={currentParams.sort ?? 'newest'}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="newest">Newest</option>
                        <option value="best_selling">Best selling</option>
                        <option value="top_rated">Top rated</option>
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

            <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
                <aside className="space-y-6">
                    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Filters</h2>
                            <Link
                                href={basePath}
                                className="text-xs text-muted-foreground hover:underline"
                            >
                                Reset
                            </Link>
                        </div>

                        <label className="flex items-center gap-2 text-sm">
                            <Link
                                href={buildHref({
                                    on_sale: !currentParams.on_sale,
                                    page: 1,
                                })}
                                className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium ${
                                    currentParams.on_sale
                                        ? 'border-sale bg-sale text-sale-foreground'
                                        : 'border-border bg-background'
                                }`}
                            >
                                On sale only
                            </Link>
                        </label>

                        {facets && facets.brands.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Brands
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {facets.brands.map((brand) => {
                                        const active = (
                                            currentParams.brand ?? []
                                        ).includes(brand.id);

                                        return (
                                            <Link
                                                key={brand.id}
                                                href={toggleBrand(brand.id)}
                                                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                                                    active
                                                        ? 'border-brand bg-brand text-brand-foreground'
                                                        : 'border-border hover:border-foreground/40'
                                                }`}
                                            >
                                                {brand.name}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {facets &&
                            facets.attributes.map((attr) => (
                                <div key={attr.id} className="space-y-2">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        {attr.name}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {attr.values.map((val) => {
                                            const active = (
                                                currentParams.attr ?? []
                                            ).includes(val.id);

                                            return (
                                                <Link
                                                    key={val.id}
                                                    href={toggleAttr(val.id)}
                                                    className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                                                        active
                                                            ? 'border-brand bg-brand text-brand-foreground'
                                                            : 'border-border hover:border-foreground/40'
                                                    }`}
                                                >
                                                    {val.name} ({val.count})
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                    </div>
                </aside>

                <div className="space-y-6">
                    {products.data.length === 0 ? (
                        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
                            No matching products found.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            {products.data.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    locale={locale}
                                />
                            ))}
                        </div>
                    )}

                    {products.meta.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                            <span className="text-muted-foreground">
                                Page {products.meta.current_page} of{' '}
                                {products.meta.last_page}
                            </span>
                            <div className="flex gap-2">
                                {products.meta.current_page > 1 && (
                                    <Link
                                        href={buildHref({
                                            page:
                                                products.meta.current_page - 1,
                                        })}
                                        className="rounded-lg border border-input bg-card px-3 py-1.5 text-sm hover:bg-accent"
                                    >
                                        Previous
                                    </Link>
                                )}
                                {products.meta.current_page <
                                    products.meta.last_page && (
                                    <Link
                                        href={buildHref({
                                            page:
                                                products.meta.current_page + 1,
                                        })}
                                        className="rounded-lg border border-input bg-card px-3 py-1.5 text-sm hover:bg-accent"
                                    >
                                        Next
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
