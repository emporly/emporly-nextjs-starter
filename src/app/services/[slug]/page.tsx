import { CalendarX, Repeat, RotateCcw, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { Container } from '@/components/store/container';
import { JsonLd } from '@/components/store/json-ld';
import { PlanCards } from '@/components/store/plan-cards';
import { Price } from '@/components/store/price';
import { ProductGallery } from '@/components/store/product-gallery';
import { RatingStars } from '@/components/store/rating-stars';
import { ServiceTabs } from '@/components/store/service-tabs';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site-url';
import { serviceJsonLd } from '@/lib/structured-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [service, defaults] = await Promise.all([
        ctx.api.services.get({ service: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!service) {
        return {};
    }

    return buildPageMetadata({
        seo: service.seo,
        defaults,
        fallbackTitle: service.name,
        path: `/services/${slug}`,
    });
}

function TrustRow({
    icon,
    title,
    children,
}: {
    icon: ReactNode;
    title: string;
    children: ReactNode;
}) {
    return (
        <li className="flex gap-3">
            <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">
                {icon}
            </span>
            <div className="min-w-0 text-sm">
                <p className="font-medium">{title}</p>
                <p className="text-muted-foreground">{children}</p>
            </div>
        </li>
    );
}

export default async function ServiceDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const service = await ctx.api.services
        .get({ service: slug })
        .catch(() => null);

    if (!service) {
        notFound();
    }

    const reviews = await ctx.api.services.reviews.list({
        service: slug,
        per_page: 20,
    });
    const path = `/services/${slug}`;
    const cheapest = [...service.plans].sort(
        (a, b) => Number(a.price.amount) - Number(b.price.amount),
    )[0];
    const pricesDiffer =
        new Set(service.plans.map((plan) => plan.price.amount)).size > 1;
    const images =
        service.images.length > 0
            ? service.images
            : service.cover_image
              ? [
                    {
                        id: 0,
                        url: service.cover_image,
                        thumb_url: service.cover_image,
                        alt: service.name,
                    },
                ]
              : [];

    return (
        <Container className="pt-4 pb-16 md:pt-6">
            <JsonLd
                data={serviceJsonLd(service, reviews.data, absoluteUrl(path))}
            />

            <Breadcrumbs
                className="mb-4 md:mb-6"
                items={[
                    { label: 'Home', href: '/' },
                    { label: 'Services', href: '/services' },
                    { label: service.name, href: path },
                ]}
            />

            <div className="grid gap-6 md:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] md:gap-10 lg:gap-14">
                <ProductGallery images={images} productName={service.name} />

                <div className="min-w-0 space-y-6">
                    <div className="space-y-3">
                        {service.category && (
                            <Link
                                href={`/services?category=${service.category.slug}`}
                                className="text-xs font-medium tracking-wide text-muted-foreground uppercase hover:text-foreground"
                            >
                                {service.category.name}
                            </Link>
                        )}
                        <h1 className="font-heading text-2xl leading-tight font-semibold break-words sm:text-3xl">
                            {service.name}
                        </h1>
                        {service.average_rating !== null &&
                            service.review_count > 0 && (
                                <a href="#reviews" className="inline-block">
                                    <RatingStars
                                        rating={service.average_rating}
                                        count={service.review_count}
                                        showValue
                                    />
                                </a>
                            )}
                        {cheapest && (
                            <Price
                                money={cheapest.price}
                                from={pricesDiffer}
                                per={cheapest.per_label}
                                locale={ctx.locale}
                                size="lg"
                            />
                        )}
                    </div>

                    <PlanCards plans={service.plans} locale={ctx.locale} />

                    <ul className="space-y-4 rounded-xl border bg-card p-4">
                        <TrustRow icon={<CalendarX />} title="Cancel any time">
                            From My subscriptions in your account.
                        </TrustRow>
                        <TrustRow
                            icon={<Repeat />}
                            title="Renews automatically"
                        >
                            Each plan shows when it renews and what cancelling
                            gives back.
                        </TrustRow>
                        <TrustRow icon={<ShieldCheck />} title="Secure payment">
                            Your payment details are protected.
                        </TrustRow>
                        {service.has_return_policy && (
                            <TrustRow icon={<RotateCcw />} title="Refunds">
                                <Link
                                    href="/policies/return"
                                    className="underline underline-offset-4 hover:text-foreground"
                                >
                                    Read the store&apos;s policy
                                </Link>
                            </TrustRow>
                        )}
                    </ul>
                </div>
            </div>

            <ServiceTabs
                slug={slug}
                descriptionHtml={service.description_html}
                reviews={reviews.data}
                reviewCount={service.review_count}
                averageRating={service.average_rating}
                ratingCounts={service.rating_counts}
                sellerName={service.seller.name}
            />
        </Container>
    );
}
