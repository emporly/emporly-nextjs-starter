import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
    PRODUCT_SORTS,
    ProductListing,
} from '@/components/store/product-listing';
import {
    parseListingParams,
    type SearchParams,
} from '@/components/store/listing/query';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const COLLECTION_SORTS = { featured: 'Featured', ...PRODUCT_SORTS };

type CollectionSort = keyof typeof COLLECTION_SORTS;

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [collection, defaults] = await Promise.all([
        ctx.api.collections.get({ collection: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!collection) {
        return {};
    }

    return buildPageMetadata({
        seo: collection.seo,
        defaults,
        fallbackTitle: collection.title,
        path: `/collections/${slug}`,
    });
}

export default async function CollectionPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<SearchParams>;
}) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const ctx = await createServerEmporly();
    const listing = parseListingParams(sp, Object.keys(COLLECTION_SORTS));
    const collection = await ctx.api.collections
        .get({ collection: slug })
        .catch(() => null);

    if (!collection) {
        notFound();
    }

    const products = await ctx.api.collections.products({
        collection: slug,
        search: listing.search,
        sort: listing.sort as CollectionSort | undefined,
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
    const total = products.meta.total;

    return (
        <ProductListing
            basePath={`/collections/${slug}`}
            title={collection.title}
            header={
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                    {collection.image && (
                        <Image
                            src={collection.image}
                            alt={collection.image_alt ?? ''}
                            width={512}
                            height={288}
                            sizes="(min-width: 640px) 16rem, 100vw"
                            priority
                            className="aspect-video w-full rounded-xl border object-cover sm:w-64"
                        />
                    )}
                    <div className="min-w-0">
                        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                            {collection.title}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {total === 1 ? '1 product' : `${total} products`}
                        </p>
                        {collection.description && (
                            <p className="mt-3 max-w-3xl text-sm whitespace-pre-line text-foreground/80 sm:text-base">
                                {collection.description}
                            </p>
                        )}
                    </div>
                </div>
            }
            breadcrumbs={[
                { label: 'Home', href: '/' },
                { label: collection.title, href: `/collections/${slug}` },
            ]}
            products={products}
            params={listing}
            sorts={COLLECTION_SORTS}
            defaultSort="featured"
            locale={ctx.locale}
        />
    );
}
