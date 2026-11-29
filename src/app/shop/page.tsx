import type { Metadata } from 'next';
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
        fallbackTitle: 'All products',
        path: '/shop',
    });
    const params = parseListingParams(sp, SORTS);
    const filtered = Object.keys(sp).some((key) => key !== 'page');

    return filtered || params.page > 1
        ? { ...meta, robots: { index: false, follow: true } }
        : meta;
}

export default async function ShopPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    const ctx = await createServerEmporly();
    const params = parseListingParams(await searchParams, SORTS);

    const products = await ctx.api.products.list({
        search: params.search,
        sort: params.sort as ProductSort | undefined,
        brand: params.brand.length > 0 ? params.brand : undefined,
        attr: params.attr.length > 0 ? params.attr : undefined,
        min_price: params.min_price,
        max_price: params.max_price,
        on_sale: params.on_sale || undefined,
        rating: params.rating,
        with_facets: true,
        page: params.page,
        per_page: 24,
    });

    return (
        <ProductListing
            basePath="/shop"
            title={params.search ? 'Search results' : 'All products'}
            breadcrumbs={[
                { label: 'Home', href: '/' },
                { label: 'All products', href: '/shop' },
            ]}
            products={products}
            params={params}
            sorts={PRODUCT_SORTS}
            defaultSort="newest"
            locale={ctx.locale}
        />
    );
}
