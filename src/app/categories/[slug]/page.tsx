import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductListing } from '@/components/store/product-listing';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    try {
        const { slug } = await params;
        const ctx = await createServerEmporly();
        const [category, defaults] = await Promise.all([
            ctx.api.categories.get({ category: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: category.seo,
            defaults,
            fallbackTitle: category.name,
            path: `/categories/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Category' };
    }
}

export default async function CategoryPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const ctx = await createServerEmporly();
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;
    const sort =
        typeof sp.sort === 'string'
            ? (sp.sort as
                  | 'newest'
                  | 'best_selling'
                  | 'top_rated'
                  | 'price_asc'
                  | 'price_desc')
            : 'newest';

    let category;

    try {
        category = await ctx.api.categories.get({ category: slug });
    } catch {
        notFound();
    }

    const products = await ctx.api.categories.products({
        category: slug,
        sort,
        with_facets: true,
        page,
        per_page: 24,
    });

    return (
        <ProductListing
            basePath={`/categories/${slug}`}
            title={category.name}
            description={category.description}
            products={products}
            locale={ctx.locale}
            currentParams={{ sort, page }}
        />
    );
}
