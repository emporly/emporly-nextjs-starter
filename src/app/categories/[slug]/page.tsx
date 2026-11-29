import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
    PRODUCT_SORTS,
    ProductListing,
    type ProductSort,
} from '@/components/store/product-listing';
import {
    parseListingParams,
    type SearchParams,
} from '@/components/store/listing/query';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SORTS = Object.keys(PRODUCT_SORTS);

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [category, defaults] = await Promise.all([
        ctx.api.categories.get({ category: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!category) {
        return {};
    }

    return buildPageMetadata({
        seo: category.seo,
        defaults,
        fallbackTitle: category.name,
        path: `/categories/${slug}`,
    });
}

export default async function CategoryPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<SearchParams>;
}) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const ctx = await createServerEmporly();
    const listing = parseListingParams(sp, SORTS);
    const category = await ctx.api.categories
        .get({ category: slug })
        .catch(() => null);

    if (!category) {
        notFound();
    }

    const products = await ctx.api.categories.products({
        category: slug,
        search: listing.search,
        sort: listing.sort as ProductSort | undefined,
        brand: listing.brand.length > 0 ? listing.brand : undefined,
        attr: listing.attr.length > 0 ? listing.attr : undefined,
        min_price: listing.min_price,
        max_price: listing.max_price,
        on_sale: listing.on_sale || undefined,
        rating: listing.rating,
        with_facets: true,
        page: listing.page,
        per_page: 24,
    });

    return (
        <ProductListing
            basePath={`/categories/${slug}`}
            title={category.name}
            description={category.description}
            breadcrumbs={[
                { label: 'Home', href: '/' },
                ...category.ancestors.map((ancestor) => ({
                    label: ancestor.name,
                    href: `/categories/${ancestor.slug}`,
                })),
                { label: category.name, href: `/categories/${slug}` },
            ]}
            subcategories={category.children}
            products={products}
            params={listing}
            sorts={PRODUCT_SORTS}
            defaultSort="newest"
            locale={ctx.locale}
            currentCategory={slug}
        />
    );
}
