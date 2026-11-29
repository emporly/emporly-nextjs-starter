import type { Metadata } from 'next';
import { ProductListing } from '@/components/store/product-listing';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    try {
        const ctx = await createServerEmporly();
        const defaults = await ctx.api.store.seo();

        return buildPageMetadata({
            defaults,
            fallbackTitle: 'Shop',
            path: '/shop',
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Shop' };
    }
}

function parseIds(value: string | string[] | undefined): number[] {
    if (!value) {
        return [];
    }

    const list = Array.isArray(value) ? value : value.split(',');

    return list
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0);
}

export default async function ShopPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const ctx = await createServerEmporly();

    const search = typeof sp.search === 'string' ? sp.search : undefined;
    const sort =
        typeof sp.sort === 'string'
            ? (sp.sort as
                  | 'newest'
                  | 'best_selling'
                  | 'top_rated'
                  | 'price_asc'
                  | 'price_desc')
            : 'newest';
    const brand = parseIds(sp.brand);
    const attr = parseIds(sp['attr[]'] ?? sp.attr);
    const min_price =
        typeof sp.min_price === 'string' ? sp.min_price : undefined;
    const max_price =
        typeof sp.max_price === 'string' ? sp.max_price : undefined;
    const on_sale = sp.on_sale === '1' || sp.on_sale === 'true';
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;

    const products = await ctx.api.products.list({
        search,
        sort,
        brand: brand.length > 0 ? brand : undefined,
        attr: attr.length > 0 ? attr : undefined,
        min_price,
        max_price,
        on_sale: on_sale || undefined,
        with_facets: true,
        page,
        per_page: 24,
    });

    return (
        <ProductListing
            basePath="/shop"
            title="Shop"
            products={products}
            locale={ctx.locale}
            currentParams={{
                search,
                sort,
                brand,
                attr,
                min_price,
                max_price,
                on_sale,
                page,
            }}
        />
    );
}
