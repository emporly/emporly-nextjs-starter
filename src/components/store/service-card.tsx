'use client';

import type { ServiceCard as ServiceCardModel } from '@emporly/emporly-js';
import { Repeat } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './image-placeholder';
import { Price } from './price';
import { CARD_IMAGE_SIZES } from './product-card';
import { RAIL_ITEM, RailArrows } from './product-rail';
import { RatingStars } from './rating-stars';
import { SectionHeading } from './section-heading';
import { useStore } from './store-context';

export function ServiceCard({
    service,
    eager = false,
    className,
}: {
    service: ServiceCardModel;
    eager?: boolean;
    className?: string;
}) {
    const { locale } = useStore();
    const href = `/services/${service.slug}`;

    return (
        <article
            className={cn(
                'group/card relative flex h-full flex-col',
                className,
            )}
        >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                <Link
                    href={href}
                    className="block size-full"
                    aria-label={service.name}
                    tabIndex={-1}
                >
                    {service.cover_image ? (
                        <>
                            <Image
                                src={service.cover_image}
                                alt=""
                                width={600}
                                height={600}
                                sizes={CARD_IMAGE_SIZES}
                                loading={eager ? 'eager' : 'lazy'}
                                className={cn(
                                    'size-full object-cover transition-[opacity,transform] duration-500 motion-safe:group-hover/card:scale-[1.03]',
                                    service.hover_image &&
                                        'group-hover/card:opacity-0',
                                )}
                            />
                            {service.hover_image && (
                                <Image
                                    src={service.hover_image}
                                    alt=""
                                    width={600}
                                    height={600}
                                    sizes={CARD_IMAGE_SIZES}
                                    loading="lazy"
                                    className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
                                />
                            )}
                        </>
                    ) : (
                        <ImagePlaceholder />
                    )}
                </Link>

                <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
                    {service.free_trial && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground shadow-sm">
                            Free trial
                        </span>
                    )}
                    {service.is_new && (
                        <span className="rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
                            New
                        </span>
                    )}
                </div>

                <div className="absolute inset-x-2 bottom-2 translate-y-2 opacity-0 transition-[opacity,transform] duration-300 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 max-md:hidden">
                    <Button
                        asChild
                        size="sm"
                        className="w-full rounded-full shadow-md"
                    >
                        <Link href={href}>
                            <Repeat className="size-4" />
                            {service.plan_count > 1
                                ? 'Choose a plan'
                                : 'Subscribe'}
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-1 pt-3">
                <p
                    className="min-h-4 truncate text-xs font-medium tracking-wide text-muted-foreground uppercase"
                    title={service.category?.name}
                >
                    {service.category?.name}
                </p>
                <h3 className="line-clamp-2 min-h-[2lh] text-sm leading-snug font-medium">
                    <Link
                        href={href}
                        className="after:absolute after:inset-0 after:content-[''] hover:underline md:after:hidden"
                    >
                        {service.name}
                    </Link>
                </h3>
                <div className="min-h-4">
                    {service.rating !== null && service.review_count > 0 && (
                        <RatingStars
                            rating={service.rating}
                            count={service.review_count}
                            size="xs"
                        />
                    )}
                </div>
                {service.price !== null && (
                    <div className="mt-auto pt-1">
                        <Price
                            money={service.price}
                            from={service.price_from}
                            per={service.per_label}
                            locale={locale}
                            size="sm"
                        />
                    </div>
                )}
            </div>
        </article>
    );
}

export function ServiceGrid({
    services,
    eagerCount = 4,
    className,
}: {
    services: ServiceCardModel[];
    eagerCount?: number;
    className?: string;
}) {
    return (
        <ul
            className={cn(
                'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6',
                className,
            )}
        >
            {services.map((service, index) => (
                <li key={service.id} className="min-w-0">
                    <ServiceCard service={service} eager={index < eagerCount} />
                </li>
            ))}
        </ul>
    );
}

export function ServicesRow({
    services,
    href,
    className,
}: {
    services: ServiceCardModel[];
    href: string | null;
    className?: string;
}) {
    if (services.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="services-row-heading" className={className}>
            <Carousel opts={{ align: 'start', dragFree: true }}>
                <SectionHeading
                    id="services-row-heading"
                    title="Services"
                    description="Subscribe to a plan and cancel any time."
                    href={href}
                    action={<RailArrows />}
                />
                <CarouselContent className="-ml-3 sm:-ml-4">
                    {services.map((service) => (
                        <CarouselItem key={service.id} className={RAIL_ITEM}>
                            <ServiceCard service={service} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
}
