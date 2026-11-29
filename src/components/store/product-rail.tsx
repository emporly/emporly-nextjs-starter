'use client';

import type { ProductCard as ProductCardModel } from '@emporly/emporly-js';
import { useId } from 'react';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';
import { ProductCard } from './product-card';
import { SectionHeading } from './section-heading';

export const RAIL_ITEM =
    'basis-[46%] pl-3 sm:basis-1/3 sm:pl-4 lg:basis-1/4 xl:basis-1/5';

export function RailArrows() {
    return (
        <div className="hidden items-center gap-1 md:flex">
            <CarouselPrevious className="static size-8 translate-y-0" />
            <CarouselNext className="static size-8 translate-y-0" />
        </div>
    );
}

export function ProductRail({
    title,
    description,
    href,
    products,
    className,
}: {
    title: string;
    description?: string | null;
    href?: string | null;
    products: ProductCardModel[];
    className?: string;
}) {
    const headingId = useId();

    if (products.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby={headingId} className={className}>
            <Carousel opts={{ align: 'start', dragFree: true }}>
                <SectionHeading
                    id={headingId}
                    title={title}
                    description={description}
                    href={href}
                    action={<RailArrows />}
                />
                <CarouselContent className="-ml-3 sm:-ml-4">
                    {products.map((product) => (
                        <CarouselItem key={product.id} className={RAIL_ITEM}>
                            <ProductCard product={product} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
}
