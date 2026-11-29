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
        const [collection, defaults] = await Promise.all([
            ctx.api.collections.get({ collection: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: collection.seo,
            defaults,
            fallbackTitle: collection.title,
            path: `/collections/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Collection' };
    }
}

export default async function CollectionPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const ctx = await createServerEmporly();
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;

    let collection;

    try {
        collection = await ctx.api.collections.get({ collection: slug });
    } catch {
        notFound();
    }

    const products = await ctx.api.collections.products({
        collection: slug,
        with_facets: true,
        page,
        per_page: 24,
    });

    return (
        <ProductListing
            basePath={`/collections/${slug}`}
            title={collection.title}
            description={collection.description}
            products={products}
            locale={ctx.locale}
            currentParams={{ page }}
        />
    );
}
