import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/store/product-card';
import { ProductInteractive } from '@/components/store/product-interactive';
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
        const [product, defaults] = await Promise.all([
            ctx.api.products.get({ product: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: product.seo,
            defaults,
            fallbackTitle: product.name,
            path: `/products/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Product' };
    }
}

export default async function ProductDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();

    let product;

    try {
        product = await ctx.api.products.get({ product: slug });
    } catch {
        notFound();
    }

    const [reviews, questions, related] = await Promise.all([
        ctx.api.products.reviews
            .list({ product: slug, per_page: 20 })
            .catch(() => ({ data: [] })),
        ctx.api.products.questions
            .list({ product: slug, per_page: 20 })
            .catch(() => ({ data: [] })),
        ctx.api.products.related({ product: slug }).catch(() => []),
    ]);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        sku: product.sku ?? undefined,
        image: product.cover_image ?? undefined,
        offers: {
            '@type': 'Offer',
            price: product.price.amount,
            priceCurrency: product.price.currency,
            availability: product.in_stock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
        },
    };

    return (
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Link href="/" className="hover:underline">
                    Home
                </Link>
                {product.category_trail.map((cat) => (
                    <span key={cat.slug} className="flex items-center gap-2">
                        <span>/</span>
                        <Link
                            href={`/categories/${cat.slug}`}
                            className="hover:underline"
                        >
                            {cat.name}
                        </Link>
                    </span>
                ))}
                <span>/</span>
                <span className="text-foreground">{product.name}</span>
            </nav>

            <ProductInteractive
                product={product}
                initialReviews={reviews.data}
                initialQuestions={questions.data}
            />

            {related.length > 0 && (
                <section className="space-y-4 border-t border-border pt-8">
                    <h2 className="text-xl font-semibold tracking-tight">
                        Related products
                    </h2>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {related.slice(0, 4).map((item) => (
                            <ProductCard
                                key={item.id}
                                product={item}
                                locale={ctx.locale}
                            />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
