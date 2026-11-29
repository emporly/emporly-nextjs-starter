'use client';

import type {
    ProductDetail,
    ProductQuestion,
    ProductVariant,
    Review,
} from '@emporly/emporly-js';
import {
    CheckCircle2,
    Minus,
    Package,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Star,
    Truck,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Price } from './price';
import { useStore } from './store-context';

export function ProductInteractive({
    product,
    initialReviews,
    initialQuestions,
}: {
    product: ProductDetail;
    initialReviews: Review[];
    initialQuestions: ProductQuestion[];
}) {
    const { locale, setCart, setMiniCartOpen, customer } = useStore();
    const gallery = product.images.map((i) => i.url);
    const allImages =
        gallery.length > 0
            ? gallery
            : product.cover_image
              ? [product.cover_image]
              : [];

    const [activeImage, setActiveImage] = useState(0);
    const [selectedVariant, setSelectedVariant] =
        useState<ProductVariant | null>(
            product.variants.find((v) => v.in_stock) ??
                product.variants[0] ??
                null,
        );
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [cartMessage, setCartMessage] = useState<string | null>(null);
    const [tab, setTab] = useState<'description' | 'reviews' | 'questions'>(
        'description',
    );

    const [reviews, setReviews] = useState<Review[]>(initialReviews);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewNotice, setReviewNotice] = useState<string | null>(null);

    const [questions] = useState<ProductQuestion[]>(initialQuestions);
    const [questionBody, setQuestionBody] = useState('');
    const [questionNotice, setQuestionNotice] = useState<string | null>(null);

    const activePrice = selectedVariant?.price ?? product.price;
    const activeCompareAt =
        selectedVariant?.compare_at_price ?? product.compare_at_price;
    const inStock = selectedVariant
        ? selectedVariant.in_stock
        : product.in_stock;

    async function addToCart() {
        setAdding(true);
        setCartMessage(null);

        try {
            const res = await fetch('/api/cart/lines', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_id: product.id,
                    variant_id: selectedVariant?.id ?? null,
                    quantity,
                }),
            });

            const data = (await res.json()) as {
                cart?: Parameters<typeof setCart>[0];
                message?: string;
            };

            if (!res.ok) {
                setCartMessage(data.message ?? 'Could not add to cart.');
                return;
            }

            if (data.cart) {
                setCart(data.cart);
                setMiniCartOpen(true);
            }
        } finally {
            setAdding(false);
        }
    }

    async function submitReview(e: React.FormEvent) {
        e.preventDefault();
        setReviewNotice(null);

        const res = await fetch('/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                kind: 'product',
                slug: product.slug,
                rating: reviewRating,
                comment: reviewComment.trim() || null,
            }),
        });

        const data = (await res.json()) as Review & { message?: string };

        if (!res.ok) {
            setReviewNotice(data.message ?? 'Could not submit review.');
            return;
        }

        setReviews([data, ...reviews]);
        setReviewComment('');
        setReviewNotice('Thank you, your review has been posted.');
    }

    async function submitQuestion(e: React.FormEvent) {
        e.preventDefault();
        setQuestionNotice(null);

        const res = await fetch('/api/questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                kind: 'ask',
                product: product.slug,
                body: questionBody.trim(),
            }),
        });

        const data = (await res.json()) as { message?: string };

        if (!res.ok) {
            setQuestionNotice(data.message ?? 'Could not submit question.');
            return;
        }

        setQuestionBody('');
        setQuestionNotice(
            data.message ?? 'Your question has been sent to the seller.',
        );
    }

    return (
        <div className="space-y-12">
            <div className="grid gap-8 lg:grid-cols-2">
                {/* Gallery */}
                <div className="space-y-3">
                    <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
                        {allImages[activeImage] ? (
                            <img
                                src={allImages[activeImage]}
                                alt={product.name}
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="flex size-full items-center justify-center text-muted-foreground">
                                <Package className="size-14 opacity-40" />
                            </div>
                        )}
                    </div>

                    {allImages.length > 1 && (
                        <div className="grid grid-cols-5 gap-2">
                            {allImages.map((src, idx) => (
                                <button
                                    key={`${src}-${idx}`}
                                    type="button"
                                    onClick={() => setActiveImage(idx)}
                                    className={`aspect-square overflow-hidden rounded-lg border-2 ${
                                        idx === activeImage
                                            ? 'border-brand'
                                            : 'border-border'
                                    }`}
                                >
                                    <img
                                        src={src}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Buy Box */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>{product.store.name}</span>
                            {product.brand && (
                                <>
                                    <span>·</span>
                                    <span>{product.brand.name}</span>
                                </>
                            )}
                            {product.category && (
                                <>
                                    <span>·</span>
                                    <Link
                                        href={`/categories/${product.category.slug}`}
                                        className="hover:underline"
                                    >
                                        {product.category.name}
                                    </Link>
                                </>
                            )}
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            {product.name}
                        </h1>

                        {product.average_rating !== null && (
                            <div className="flex items-center gap-2 text-sm">
                                <Star className="size-4 fill-highlight text-highlight" />
                                <span className="font-medium">
                                    {product.average_rating.toFixed(1)}
                                </span>
                                <span className="text-muted-foreground">
                                    ({product.review_count} reviews)
                                </span>
                            </div>
                        )}
                    </div>

                    <Price
                        money={activePrice}
                        compareAt={activeCompareAt}
                        locale={locale}
                        size="lg"
                        showDiscount
                    />

                    <div>
                        {inStock ? (
                            <Badge variant="highlight">
                                <CheckCircle2 className="mr-1 size-3.5" />
                                In stock
                            </Badge>
                        ) : (
                            <Badge variant="destructive">Out of stock</Badge>
                        )}
                    </div>

                    {product.variants.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-sm font-medium">Options</p>
                            <div className="flex flex-wrap gap-2">
                                {product.variants.map((variant) => (
                                    <button
                                        key={variant.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedVariant(variant)
                                        }
                                        className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                                            selectedVariant?.id === variant.id
                                                ? 'border-brand bg-brand text-brand-foreground'
                                                : 'border-border bg-card hover:border-foreground/40'
                                        }`}
                                    >
                                        {variant.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex h-10 items-center rounded-lg border border-input bg-card">
                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((q) => Math.max(1, q - 1))
                                }
                                className="px-3 text-muted-foreground hover:text-foreground"
                                aria-label="Decrease quantity"
                            >
                                <Minus className="size-4" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium tabular-nums">
                                {quantity}
                            </span>
                            <button
                                type="button"
                                onClick={() => setQuantity((q) => q + 1)}
                                className="px-3 text-muted-foreground hover:text-foreground"
                                aria-label="Increase quantity"
                            >
                                <Plus className="size-4" />
                            </button>
                        </div>

                        <Button
                            type="button"
                            size="lg"
                            disabled={!inStock || adding}
                            onClick={addToCart}
                            className="flex-1 sm:flex-none"
                        >
                            <ShoppingCart className="size-4" />
                            <span>{adding ? 'Adding...' : 'Add to cart'}</span>
                        </Button>
                    </div>

                    {cartMessage && (
                        <p className="text-sm text-destructive">
                            {cartMessage}
                        </p>
                    )}

                    <div className="grid gap-3 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
                        {product.cod_available && (
                            <div className="flex items-center gap-2">
                                <Truck className="size-4 text-foreground" />
                                <span>Cash on delivery available</span>
                            </div>
                        )}
                        {product.has_return_policy && (
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="size-4 text-foreground" />
                                <span>
                                    Protected under store{' '}
                                    <Link
                                        href="/policies/return"
                                        className="underline"
                                    >
                                        return policy
                                    </Link>
                                </span>
                            </div>
                        )}
                    </div>

                    {product.specs.length > 0 && (
                        <dl className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
                            {product.specs.map((spec) => (
                                <div
                                    key={spec.name}
                                    className="grid grid-cols-2 px-4 py-2.5"
                                >
                                    <dt className="text-muted-foreground">
                                        {spec.name}
                                    </dt>
                                    <dd className="font-medium">
                                        {spec.values.join(', ')}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="space-y-6 border-t border-border pt-8">
                <div className="flex flex-wrap gap-2 border-b border-border pb-3">
                    {(
                        [
                            ['description', 'Description'],
                            ['reviews', `Reviews (${reviews.length})`],
                            ['questions', `Questions (${questions.length})`],
                        ] as const
                    ).map(([id, label]) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setTab(id)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                tab === id
                                    ? 'bg-brand text-brand-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {tab === 'description' && (
                    <div
                        className="prose prose-sm max-w-none dark:prose-invert"
                        dangerouslySetInnerHTML={{
                            __html: product.description_html,
                        }}
                    />
                )}

                {tab === 'reviews' && (
                    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="space-y-4">
                            {reviews.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No reviews yet.
                                </p>
                            ) : (
                                reviews.map((rev) => (
                                    <div
                                        key={rev.id}
                                        className="space-y-2 rounded-xl border border-border bg-card p-4"
                                    >
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span className="font-medium text-foreground">
                                                {rev.author_name ??
                                                    'Verified Buyer'}
                                            </span>
                                            <span>{rev.rating} / 5 stars</span>
                                        </div>
                                        {rev.comment && (
                                            <p className="text-sm">
                                                {rev.comment}
                                            </p>
                                        )}
                                        {rev.reply && (
                                            <div className="rounded-lg bg-secondary p-3 text-xs">
                                                <p className="font-medium">
                                                    Store reply
                                                </p>
                                                <p className="mt-1">
                                                    {rev.reply.body}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        <form
                            onSubmit={submitReview}
                            className="space-y-4 rounded-xl border border-border bg-card p-5 h-fit"
                        >
                            <h3 className="text-base font-semibold">
                                Write a review
                            </h3>
                            <div className="space-y-1">
                                <label className="text-xs font-medium">
                                    Rating (1-5)
                                </label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={5}
                                    value={reviewRating}
                                    onChange={(e) =>
                                        setReviewRating(Number(e.target.value))
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-medium">
                                    Comment
                                </label>
                                <Textarea
                                    value={reviewComment}
                                    onChange={(e) =>
                                        setReviewComment(e.target.value)
                                    }
                                    placeholder="Share your experience..."
                                />
                            </div>
                            <Button type="submit" disabled={!customer}>
                                {customer
                                    ? 'Submit review'
                                    : 'Sign in to review'}
                            </Button>
                            {reviewNotice && (
                                <p className="text-xs text-muted-foreground">
                                    {reviewNotice}
                                </p>
                            )}
                        </form>
                    </div>
                )}

                {tab === 'questions' && (
                    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="space-y-4">
                            {questions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No questions answered yet.
                                </p>
                            ) : (
                                questions.map((q) => (
                                    <div
                                        key={q.id}
                                        className="space-y-2 rounded-xl border border-border bg-card p-4"
                                    >
                                        <p className="text-sm font-medium">
                                            {q.body}
                                        </p>
                                        {q.answer && (
                                            <p className="text-sm text-muted-foreground">
                                                {q.answer.body}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        <form
                            onSubmit={submitQuestion}
                            className="space-y-4 rounded-xl border border-border bg-card p-5 h-fit"
                        >
                            <h3 className="text-base font-semibold">
                                Ask a question
                            </h3>
                            <Textarea
                                required
                                value={questionBody}
                                onChange={(e) =>
                                    setQuestionBody(e.target.value)
                                }
                                placeholder="Ask the seller about sizing, specs, or compatibility..."
                            />
                            <Button type="submit" disabled={!customer}>
                                {customer
                                    ? 'Submit question'
                                    : 'Sign in to ask'}
                            </Button>
                            {questionNotice && (
                                <p className="text-xs text-muted-foreground">
                                    {questionNotice}
                                </p>
                            )}
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
