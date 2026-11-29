import type { ProductCard as ProductCardModel } from '@emporly/emporly-js';
import { Package, Star } from 'lucide-react';
import Link from 'next/link';
import { discountPercent } from '@/lib/money';
import { Price } from './price';

export function ProductCard({
    product,
    locale,
}: {
    product: ProductCardModel;
    locale: string;
}) {
    const discount = discountPercent(
        product.price.amount,
        product.compare_at_price?.amount,
    );

    return (
        <Link
            href={`/products/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                {product.cover_image ? (
                    <>
                        <img
                            src={product.cover_image}
                            alt={product.name}
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {product.hover_image && (
                            <img
                                src={product.hover_image}
                                alt=""
                                className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />
                        )}
                    </>
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                        <Package className="size-10 opacity-40" />
                    </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {discount !== null && (
                        <span className="rounded-full bg-sale px-2.5 py-0.5 text-xs font-semibold text-sale-foreground shadow-xs">
                            -{discount}%
                        </span>
                    )}
                    {product.is_new && (
                        <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold text-highlight-foreground shadow-xs">
                            New
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                {(product.brand || product.category) && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {product.brand && (
                            <span className="truncate font-medium">
                                {product.brand.name}
                            </span>
                        )}
                        {product.brand && product.category && <span>·</span>}
                        {product.category && (
                            <span className="truncate">
                                {product.category.name}
                            </span>
                        )}
                    </div>
                )}

                <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:underline">
                    {product.name}
                </h3>

                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <Price
                        money={product.price}
                        compareAt={product.compare_at_price}
                        from={product.price_from}
                        locale={locale}
                        size="sm"
                    />
                    {product.rating !== null && product.review_count > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            <Star className="size-3.5 fill-highlight text-highlight" />
                            <span className="font-medium text-foreground">
                                {product.rating.toFixed(1)}
                            </span>
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
