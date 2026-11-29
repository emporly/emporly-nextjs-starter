import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { Container } from '@/components/store/container';
import { JsonLd } from '@/components/store/json-ld';
import { ProductInteractive } from '@/components/store/product-interactive';
import { ProductRail } from '@/components/store/product-rail';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site-url';
import { productJsonLd } from '@/lib/structured-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [product, defaults] = await Promise.all([
        ctx.api.products.get({ product: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!product) {
        return {};
    }

    return buildPageMetadata({
        seo: product.seo,
        defaults,
        fallbackTitle: product.name,
        path: `/products/${slug}`,
    });
}

export default async function ProductDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const product = await ctx.api.products
        .get({ product: slug })
        .catch(() => null);

    if (!product) {
        notFound();
    }

    const [reviews, questions, related] = await Promise.all([
        ctx.api.products.reviews.list({ product: slug, per_page: 20 }),
        ctx.api.products.questions.list({ product: slug, per_page: 20 }),
        ctx.api.products.related({ product: slug }),
    ]);
    const path = `/products/${slug}`;
    const lastCategory = product.category_trail.at(-1);

    return (
        <Container className="py-6 sm:py-8">
            <JsonLd
                data={productJsonLd(product, reviews.data, absoluteUrl(path))}
            />

            <Breadcrumbs
                className="mb-4 sm:mb-6"
                items={[
                    { label: 'Home', href: '/' },
                    ...product.category_trail.map((category) => ({
                        label: category.name,
                        href: `/categories/${category.slug}`,
                    })),
                    { label: product.name, href: path },
                ]}
            />

            <ProductInteractive
                product={product}
                initialReviews={reviews.data}
                initialQuestions={questions.data}
                questionTotal={questions.meta.total}
            />

            <ProductRail
                className="mt-14"
                title="You may also like"
                href={
                    lastCategory ? `/categories/${lastCategory.slug}` : '/shop'
                }
                products={related}
            />
        </Container>
    );
}
