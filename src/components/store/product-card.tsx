'use client';

import type { ProductCard as ProductCardModel } from '@emporly/emporly-js';
import { Loader2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { discountPercent } from '@/lib/money';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './image-placeholder';
import { Price } from './price';
import { RatingStars } from './rating-stars';
import { useStore } from './store-context';

export const CARD_IMAGE_SIZES =
    '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw';

export function ProductCard({
    product,
    eager = false,
    className,
}: {
    product: ProductCardModel;
    eager?: boolean;
    className?: string;
}) {
    const { locale, addToCart } = useStore();
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const href = `/products/${product.slug}`;
    const discount = product.price_from
        ? null
        : discountPercent(
              product.price.amount,
              product.compare_at_price?.amount,
          );

    async function add() {
        setProcessing(true);
        setError(null);
        setError(await addToCart({ productId: product.id }));
        setProcessing(false);
    }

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
                    aria-label={product.name}
                    tabIndex={-1}
                >
                    {product.cover_image ? (
                        <>
                            <Image
                                src={product.cover_image}
                                alt=""
                                width={600}
                                height={600}
                                sizes={CARD_IMAGE_SIZES}
                                loading={eager ? 'eager' : 'lazy'}
                                className={cn(
                                    'size-full object-cover transition-[opacity,transform] duration-500 motion-safe:group-hover/card:scale-[1.03]',
                                    product.hover_image &&
                                        'group-hover/card:opacity-0',
                                )}
                            />
                            {product.hover_image && (
                                <Image
                                    src={product.hover_image}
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
                    {discount !== null && (
                        <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-highlight-foreground shadow-sm">
                            -{discount}%
                        </span>
                    )}
                    {product.is_new && (
                        <span className="rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
                            New
                        </span>
                    )}
                </div>

                <div className="absolute inset-x-2 bottom-2 translate-y-2 opacity-0 transition-[opacity,transform] duration-300 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 max-md:hidden">
                    {product.has_variants ? (
                        <Button
                            asChild
                            size="sm"
                            variant="secondary"
                            className="w-full rounded-full bg-background/95 shadow-md backdrop-blur hover:bg-background"
                        >
                            <Link href={href}>Choose options</Link>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            size="sm"
                            className="w-full rounded-full shadow-md"
                            disabled={processing}
                            onClick={add}
                        >
                            {processing ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <ShoppingBag className="size-4" />
                            )}
                            Add to cart
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-1 pt-3">
                <p
                    className="min-h-4 truncate text-xs font-medium tracking-wide text-muted-foreground uppercase"
                    title={product.brand?.name}
                >
                    {product.brand?.name}
                </p>
                <h3 className="line-clamp-2 min-h-[2lh] text-sm leading-snug font-medium">
                    <Link
                        href={href}
                        className="after:absolute after:inset-0 after:content-[''] hover:underline md:after:hidden"
                    >
                        {product.name}
                    </Link>
                </h3>
                <div className="flex min-h-5 items-center">
                    {product.rating !== null && product.review_count > 0 ? (
                        <RatingStars
                            rating={product.rating}
                            count={product.review_count}
                            size="xs"
                        />
                    ) : (
                        <span className="text-xs text-muted-foreground/70">
                            No reviews yet
                        </span>
                    )}
                </div>
                <div className="mt-auto pt-1">
                    <Price
                        money={product.price}
                        compareAt={product.compare_at_price}
                        from={product.price_from}
                        locale={locale}
                        size="sm"
                    />
                </div>
                {error && (
                    <p role="alert" className="text-xs text-destructive">
                        {error}
                    </p>
                )}
            </div>
        </article>
    );
}
