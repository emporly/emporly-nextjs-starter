'use client';

import type { HomeHero } from '@emporly/emporly-js';
import { ArrowRight, MessageSquare, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Container } from './container';
import { RatingStars } from './rating-stars';
import { useStore } from './store-context';

export function StoreHero({ hero }: { hero: HomeHero }) {
    const { customer, setChatOpen } = useStore();
    const hasCover = hero.cover_image !== null;

    return (
        <section
            aria-labelledby="store-hero-heading"
            className={cn(
                'relative isolate overflow-hidden',
                hasCover ? 'text-white' : 'bg-primary text-primary-foreground',
            )}
        >
            {hero.cover_image ? (
                <>
                    <Image
                        src={hero.cover_image}
                        alt=""
                        width={1600}
                        height={400}
                        sizes="100vw"
                        priority
                        className="absolute inset-0 -z-20 size-full object-cover"
                    />
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/40 to-black/10"
                    />
                </>
            ) : (
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-gradient-to-br from-white/15 via-transparent to-black/20"
                />
            )}

            <Container className="flex min-h-[300px] flex-col justify-end py-10 sm:min-h-[380px] sm:py-14">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
                    <Avatar className="size-20 shrink-0 border-4 border-white/90 shadow-lg sm:size-24">
                        <AvatarImage src={hero.avatar ?? undefined} alt="" />
                        <AvatarFallback className="bg-white text-2xl font-semibold text-graphite">
                            {hero.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <h1
                            id="store-hero-heading"
                            className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl"
                        >
                            {hero.name}
                        </h1>
                        {hero.tagline && (
                            <p className="mt-2 max-w-2xl text-base opacity-90 sm:text-lg">
                                {hero.tagline}
                            </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm opacity-90">
                            {hero.rating !== null && (
                                <span className="flex items-center gap-1.5">
                                    <RatingStars rating={hero.rating} />
                                    <span>
                                        {hero.rating.toFixed(1)} (
                                        {hero.review_count}{' '}
                                        {hero.review_count === 1
                                            ? 'review'
                                            : 'reviews'}
                                        )
                                    </span>
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <Package className="size-4" aria-hidden />
                                {hero.product_count}{' '}
                                {hero.product_count === 1
                                    ? 'product'
                                    : 'products'}
                            </span>
                        </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                            asChild={!customer}
                            size="lg"
                            variant="outline"
                            className="rounded-full border-current/40 bg-transparent px-6 text-inherit hover:bg-white/15 hover:text-inherit"
                            onClick={
                                customer ? () => setChatOpen(true) : undefined
                            }
                        >
                            {customer ? (
                                <>
                                    <MessageSquare />
                                    Message store
                                </>
                            ) : (
                                <Link href="/login?redirect=/">
                                    <MessageSquare />
                                    Message store
                                </Link>
                            )}
                        </Button>
                        {hero.product_count > 0 && (
                            <Button
                                asChild
                                size="lg"
                                className="w-fit rounded-full bg-white px-6 text-graphite hover:bg-white/90"
                            >
                                <Link href="/shop">
                                    Shop now
                                    <ArrowRight />
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </Container>
        </section>
    );
}
