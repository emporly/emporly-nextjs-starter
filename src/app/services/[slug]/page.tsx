import { Check, Star } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Price } from '@/components/store/price';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
        const [service, defaults] = await Promise.all([
            ctx.api.services.get({ service: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: service.seo,
            defaults,
            fallbackTitle: service.name,
            path: `/services/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Service' };
    }
}

export default async function ServiceDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();

    let service;

    try {
        service = await ctx.api.services.get({ service: slug });
    } catch {
        notFound();
    }

    const reviews = await ctx.api.services.reviews
        .list({ service: slug, per_page: 10 })
        .catch(() => ({ data: [] }));

    return (
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-border bg-muted aspect-[16/10]">
                        {service.cover_image && (
                            <img
                                src={service.cover_image}
                                alt={service.name}
                                className="size-full object-cover"
                            />
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span>Sold by {service.store.name}</span>
                        {service.average_rating !== null && (
                            <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                <Star className="size-4 fill-highlight text-highlight" />
                                {service.average_rating.toFixed(1)} (
                                {service.review_count})
                            </span>
                        )}
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {service.name}
                    </h1>
                    <div
                        className="prose prose-sm max-w-none dark:prose-invert"
                        dangerouslySetInnerHTML={{
                            __html: service.description_html,
                        }}
                    />
                </div>

                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Plans</h2>
                    {service.plans.map((plan) => (
                        <Card
                            key={plan.id}
                            className={
                                plan.highlighted
                                    ? 'border-brand ring-1 ring-brand'
                                    : ''
                            }
                        >
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>{plan.name}</CardTitle>
                                    {plan.highlighted && (
                                        <Badge variant="default">Popular</Badge>
                                    )}
                                </div>
                                <Price
                                    money={plan.price}
                                    per={plan.per_label}
                                    locale={ctx.locale}
                                    size="lg"
                                />
                                {plan.trial_days > 0 && (
                                    <p className="text-xs font-medium text-highlight-text">
                                        {plan.trial_days}-day free trial
                                    </p>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                {plan.description && (
                                    <p className="text-muted-foreground">
                                        {plan.description}
                                    </p>
                                )}
                                <ul className="space-y-1.5">
                                    {plan.features.map((feat) => (
                                        <li
                                            key={feat}
                                            className="flex items-start gap-2"
                                        >
                                            <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href={`/account/subscriptions`}
                                    className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:opacity-90"
                                >
                                    Manage subscriptions
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {reviews.data.length > 0 && (
                <section className="space-y-4 border-t border-border pt-8">
                    <h2 className="text-xl font-semibold">
                        Customer reviews ({service.review_count})
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {reviews.data.map((rev) => (
                            <Card key={rev.id}>
                                <CardContent className="space-y-2 p-4">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span className="font-medium text-foreground">
                                            {rev.author_name ?? 'Customer'}
                                        </span>
                                        <span>{rev.rating} / 5</span>
                                    </div>
                                    {rev.comment && (
                                        <p className="text-sm">{rev.comment}</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
