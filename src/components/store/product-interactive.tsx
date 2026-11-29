'use client';

import type {
    ProductDetail,
    ProductQuestion,
    ProductVariant,
    Review,
} from '@emporly/emporly-js';
import {
    Banknote,
    Loader2,
    MessageCircleQuestion,
    Minus,
    Plus,
    RotateCcw,
    ShoppingBag,
    Store as StoreIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { assistantEnabled } from '@/lib/api-extras';
import { formatDate } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { Price } from './price';
import { ProductGallery } from './product-gallery';
import { RatingStars } from './rating-stars';
import { ReportDialog, type ReportReason } from './report-dialog';
import { RatingSummary, ReviewCard } from './reviews';
import { readApiError, useStore } from './store-context';

const QUESTION_REPORT_REASONS: ReportReason[] = [
    { value: 'spam', label: 'Spam or advertising' },
    { value: 'harassment', label: 'Harassment' },
    { value: 'scam', label: 'Scam or fraud' },
    { value: 'off_platform', label: 'Asks to deal outside the store' },
    { value: 'offensive', label: 'Offensive' },
    { value: 'other', label: 'Something else' },
];

type TabValue = 'description' | 'reviews' | 'questions' | 'shipping';

// The variant for $value on option $axis that keeps the most of the current selection, in stock first.
function closestVariant(
    variants: ProductVariant[],
    selection: string[],
    axis: number,
    value: string,
): ProductVariant | undefined {
    const candidates = variants.filter(
        (variant) => variant.option_values[axis] === value,
    );
    const score = (variant: ProductVariant) =>
        variant.option_values.filter(
            (option, index) => index !== axis && option === selection[index],
        ).length + (variant.in_stock ? 100 : 0);

    return [...candidates].sort((a, b) => score(b) - score(a))[0];
}

function postJson(url: string, body: Record<string, unknown>) {
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

export function ProductInteractive({
    product,
    initialReviews,
    initialQuestions,
    questionTotal,
}: {
    product: ProductDetail;
    initialReviews: Review[];
    initialQuestions: ProductQuestion[];
    questionTotal: number;
}) {
    const { locale, customer, store, addToCart, setAssistantOpen } = useStore();
    const hasVariants = product.options !== null && product.variants.length > 0;
    const [selection, setSelection] = useState<string[]>(
        () =>
            (
                product.variants.find((variant) => variant.in_stock) ??
                product.variants[0]
            )?.option_values ?? [],
    );
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [cartError, setCartError] = useState<string | null>(null);
    const [tab, setTab] = useState<TabValue>('description');
    const tabsRef = useRef<HTMLDivElement>(null);

    const [reviews, setReviews] = useState<Review[]>(initialReviews);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewNotice, setReviewNotice] = useState<string | null>(null);

    const [questionBody, setQuestionBody] = useState('');
    const [questionNotice, setQuestionNotice] = useState<string | null>(null);

    const variant = hasVariants
        ? product.variants.find((candidate) =>
              candidate.option_values.every(
                  (value, index) => value === selection[index],
              ),
          )
        : undefined;
    const price = variant?.price ?? product.price;
    const compareAt = hasVariants
        ? (variant?.compare_at_price ?? null)
        : product.compare_at_price;
    const inStock = hasVariants
        ? (variant?.in_stock ?? false)
        : product.in_stock;
    const saving =
        compareAt && Number(compareAt.amount) > Number(price.amount)
            ? (Number(compareAt.amount) - Number(price.amount)).toFixed(2)
            : null;
    const sku = variant?.sku ?? product.sku;
    const sellerName = product.seller.name;

    function choose(axis: number, value: string) {
        const next = closestVariant(product.variants, selection, axis, value);

        if (next) {
            setSelection(next.option_values);
        }
    }

    function showReviews() {
        setTab('reviews');
        tabsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

    async function add() {
        setAdding(true);
        setCartError(null);
        setCartError(
            await addToCart({
                productId: product.id,
                variantId: variant?.id ?? null,
                quantity,
            }),
        );
        setAdding(false);
    }

    async function submitReview(event: FormEvent) {
        event.preventDefault();
        setReviewNotice(null);

        const res = await postJson('/api/reviews', {
            kind: 'product',
            slug: product.slug,
            rating: reviewRating,
            comment: reviewComment.trim() || null,
        });

        if (!res.ok) {
            setReviewNotice(
                await readApiError(res, 'Could not post the review.'),
            );

            return;
        }

        setReviews([(await res.json()) as Review, ...reviews]);
        setReviewComment('');
        setReviewNotice('Thank you, your review is posted.');
    }

    async function submitQuestion(event: FormEvent) {
        event.preventDefault();
        setQuestionNotice(null);

        const res = await postJson('/api/questions', {
            kind: 'ask',
            product: product.slug,
            body: questionBody.trim(),
        });

        if (!res.ok) {
            setQuestionNotice(
                await readApiError(res, 'Could not send the question.'),
            );

            return;
        }

        const data = (await res.json()) as { message?: string };
        setQuestionBody('');
        setQuestionNotice(
            data.message ?? 'Your question is sent to the seller.',
        );
    }

    return (
        <>
            <div className="grid gap-6 md:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] md:gap-10 lg:gap-14">
                <ProductGallery
                    images={
                        product.images.length > 0
                            ? product.images
                            : product.cover_image
                              ? [
                                    {
                                        id: 0,
                                        url: product.cover_image,
                                        thumb_url: product.cover_image,
                                        alt: product.name,
                                    },
                                ]
                              : []
                    }
                    productName={product.name}
                />

                <div className="min-w-0 space-y-6 md:sticky md:top-40 md:self-start">
                    <div className="space-y-5">
                        <div className="space-y-2">
                            {product.brand && (
                                <p className="text-sm font-medium text-muted-foreground">
                                    {product.brand.name}
                                </p>
                            )}
                            <h1 className="font-heading text-2xl leading-tight font-semibold tracking-tight break-words sm:text-3xl">
                                {product.name}
                            </h1>
                            {product.review_count > 0 &&
                            product.average_rating !== null ? (
                                <button
                                    type="button"
                                    onClick={showReviews}
                                    className="flex items-center gap-2 pt-1 text-sm text-muted-foreground hover:text-foreground"
                                >
                                    <RatingStars
                                        rating={product.average_rating}
                                        size="md"
                                        showValue
                                    />
                                    <span className="underline-offset-4 hover:underline">
                                        {product.review_count}{' '}
                                        {product.review_count === 1
                                            ? 'review'
                                            : 'reviews'}
                                    </span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={showReviews}
                                    className="block pt-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                                >
                                    No reviews yet
                                </button>
                            )}
                        </div>

                        <div className="space-y-1">
                            <Price
                                money={price}
                                compareAt={compareAt}
                                locale={locale}
                                size="lg"
                                showDiscount
                            />
                            {saving && (
                                <p className="text-sm font-medium text-sale">
                                    You save{' '}
                                    {formatMoney(
                                        saving,
                                        price.currency,
                                        locale,
                                    )}
                                </p>
                            )}
                            {saving && product.sale_ends_at && (
                                <p className="text-sm text-muted-foreground">
                                    Sale ends{' '}
                                    {formatDate(product.sale_ends_at, locale)}
                                </p>
                            )}
                        </div>

                        {hasVariants &&
                            product.options?.map((option, axis) => (
                                <div key={option.name} className="space-y-2">
                                    <p className="text-sm font-medium">
                                        {option.name}
                                        {selection[axis] && (
                                            <span className="font-normal text-muted-foreground">
                                                : {selection[axis]}
                                            </span>
                                        )}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {option.values.map((value) => {
                                            const selected =
                                                selection[axis] === value;
                                            const available =
                                                closestVariant(
                                                    product.variants,
                                                    selection,
                                                    axis,
                                                    value,
                                                )?.in_stock ?? false;

                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() =>
                                                        choose(axis, value)
                                                    }
                                                    className={cn(
                                                        'min-w-11 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                                                        selected
                                                            ? 'border-primary bg-primary text-primary-foreground'
                                                            : 'bg-background hover:border-foreground',
                                                        !available &&
                                                            'border-dashed text-muted-foreground line-through opacity-60',
                                                    )}
                                                >
                                                    {value}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                        <div className="space-y-1">
                            <p
                                className={cn(
                                    'flex items-center gap-2 text-sm font-medium',
                                    inStock
                                        ? 'text-success'
                                        : 'text-destructive',
                                )}
                            >
                                <span
                                    className={cn(
                                        'size-2 rounded-full',
                                        inStock
                                            ? 'bg-success'
                                            : 'bg-destructive',
                                    )}
                                />
                                {inStock ? 'In stock' : 'Out of stock'}
                            </p>
                            {sku && (
                                <p className="text-xs text-muted-foreground">
                                    SKU {sku}
                                </p>
                            )}
                        </div>

                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="inline-flex h-12 items-center rounded-full border bg-background">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuantity((current) =>
                                                Math.max(1, current - 1),
                                            )
                                        }
                                        disabled={!inStock || quantity <= 1}
                                        className="flex size-12 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="size-4" />
                                    </button>
                                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuantity(
                                                (current) => current + 1,
                                            )
                                        }
                                        disabled={!inStock}
                                        className="flex size-12 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="size-4" />
                                    </button>
                                </div>
                                <Button
                                    type="button"
                                    size="lg"
                                    className="h-12 min-w-40 flex-1 rounded-full text-base"
                                    disabled={adding || !inStock}
                                    onClick={add}
                                >
                                    {adding ? (
                                        <Loader2 className="animate-spin" />
                                    ) : (
                                        <ShoppingBag />
                                    )}
                                    {inStock ? 'Add to cart' : 'Out of stock'}
                                </Button>
                            </div>
                            {cartError && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {cartError}
                                </p>
                            )}
                        </div>
                    </div>

                    <ul className="space-y-3 rounded-xl border p-4 text-sm">
                        <li className="flex items-start gap-3">
                            <StoreIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <span>
                                Sold by{' '}
                                <span className="font-medium">
                                    {product.store.name}
                                </span>
                            </span>
                        </li>
                        {product.cod_available && (
                            <li className="flex items-start gap-3">
                                <Banknote className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <span>Cash on delivery available</span>
                            </li>
                        )}
                        {product.has_return_policy && (
                            <li className="flex items-start gap-3">
                                <RotateCcw className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <span>
                                    Returns accepted.{' '}
                                    <Link
                                        href="/policies/return"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Read the return policy
                                    </Link>
                                </span>
                            </li>
                        )}
                    </ul>

                    {assistantEnabled(store) && (
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => setAssistantOpen(true)}
                        >
                            <MessageCircleQuestion />
                            Ask about this product
                        </Button>
                    )}
                </div>
            </div>

            <div
                ref={tabsRef}
                id="reviews"
                className="mt-12 scroll-mt-40 md:mt-16"
            >
                <Tabs
                    value={tab}
                    onValueChange={(value) => setTab(value as TabValue)}
                >
                    <TabsList
                        variant="line"
                        className="h-auto w-full scrollbar-none justify-start overflow-x-auto border-b pb-0"
                    >
                        <TabsTrigger
                            value="description"
                            className="flex-none px-4"
                        >
                            Description
                        </TabsTrigger>
                        <TabsTrigger value="reviews" className="flex-none px-4">
                            Reviews ({product.review_count})
                        </TabsTrigger>
                        <TabsTrigger
                            value="questions"
                            className="flex-none px-4"
                        >
                            Questions ({questionTotal})
                        </TabsTrigger>
                        <TabsTrigger
                            value="shipping"
                            className="flex-none px-4"
                        >
                            Shipping and returns
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="description" className="pt-6">
                        {product.description_html ? (
                            <div
                                className="prose prose-base max-w-3xl break-words text-foreground/85 dark:prose-invert"
                                dangerouslySetInnerHTML={{
                                    __html: product.description_html,
                                }}
                            />
                        ) : product.specs.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                The seller hasn&apos;t added a description yet.
                            </p>
                        ) : null}
                        {product.specs.length > 0 && (
                            <section className="mt-8">
                                <h2 className="mb-3 text-base font-semibold">
                                    Specifications
                                </h2>
                                <div className="overflow-hidden rounded-lg border">
                                    <dl className="-mb-px grid text-sm md:grid-cols-2">
                                        {product.specs.map((spec) => (
                                            <div
                                                key={spec.name}
                                                className="grid gap-1 border-b px-4 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 md:odd:border-r"
                                            >
                                                <dt className="text-muted-foreground">
                                                    {spec.name}
                                                </dt>
                                                <dd className="text-foreground/90">
                                                    {spec.values.join(', ')}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </section>
                        )}
                    </TabsContent>

                    <TabsContent value="reviews" className="pt-6">
                        <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
                            <div className="space-y-6">
                                <RatingSummary
                                    average={product.average_rating}
                                    total={product.review_count}
                                    counts={product.rating_counts}
                                />
                                <form
                                    onSubmit={submitReview}
                                    className="space-y-4 rounded-xl border p-5"
                                >
                                    <h3 className="text-base font-semibold">
                                        Write a review
                                    </h3>
                                    <div className="space-y-2">
                                        <Label>Your rating</Label>
                                        <div
                                            className="flex gap-1"
                                            role="radiogroup"
                                            aria-label="Your rating"
                                        >
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={
                                                        reviewRating === star
                                                    }
                                                    aria-label={`${star} out of 5`}
                                                    onClick={() =>
                                                        setReviewRating(star)
                                                    }
                                                    className={cn(
                                                        'flex size-9 items-center justify-center rounded-md border text-sm font-medium tabular-nums',
                                                        star <= reviewRating
                                                            ? 'border-warning bg-warning text-warning-foreground'
                                                            : 'bg-background text-muted-foreground',
                                                    )}
                                                >
                                                    {star}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="review-comment">
                                            Comment
                                        </Label>
                                        <Textarea
                                            id="review-comment"
                                            value={reviewComment}
                                            onChange={(event) =>
                                                setReviewComment(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="What did you like or dislike?"
                                        />
                                    </div>
                                    {customer ? (
                                        <Button type="submit">
                                            Post review
                                        </Button>
                                    ) : (
                                        <Button asChild variant="outline">
                                            <Link
                                                href={`/login?redirect=/products/${product.slug}`}
                                            >
                                                Log in to review
                                            </Link>
                                        </Button>
                                    )}
                                    {reviewNotice && (
                                        <p className="text-sm text-muted-foreground">
                                            {reviewNotice}
                                        </p>
                                    )}
                                </form>
                            </div>
                            <div className="min-w-0">
                                {reviews.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No reviews yet. Buyers can review it
                                        once their order is delivered.
                                    </p>
                                ) : (
                                    reviews.map((review) => (
                                        <ReviewCard
                                            key={review.id}
                                            review={review}
                                            sellerName={sellerName}
                                            report={(reason, details) =>
                                                postJson('/api/reviews', {
                                                    kind: 'report_product_review',
                                                    slug: product.slug,
                                                    review_id: review.id,
                                                    reason,
                                                    details,
                                                })
                                            }
                                        />
                                    ))
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="questions" className="pt-6">
                        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                            <div className="min-w-0">
                                {initialQuestions.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No questions yet. Ask the first one.
                                    </p>
                                ) : (
                                    initialQuestions.map((question) => (
                                        <article
                                            key={question.id}
                                            className="space-y-2 border-b py-5 first:pt-0 last:border-b-0"
                                        >
                                            <p className="text-sm font-medium break-words">
                                                Q: {question.body}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {question.author_name ??
                                                    'A shopper'}
                                                {question.is_verified_buyer &&
                                                    ' · Verified buyer'}
                                                {question.created_at &&
                                                    ` · ${formatDate(question.created_at, locale)}`}
                                            </p>
                                            {question.answer ? (
                                                <div className="rounded-lg border-l-2 border-primary bg-muted/60 p-3 text-sm">
                                                    <p className="text-xs font-medium">
                                                        Answer from {sellerName}
                                                    </p>
                                                    <p className="mt-1 break-words whitespace-pre-line text-muted-foreground">
                                                        {question.answer.body}
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-muted-foreground">
                                                    Waiting for the seller to
                                                    answer.
                                                </p>
                                            )}
                                            <div className="flex justify-end">
                                                <ReportDialog
                                                    title="Report this question"
                                                    reasons={
                                                        QUESTION_REPORT_REASONS
                                                    }
                                                    send={(reason, details) =>
                                                        postJson(
                                                            '/api/questions',
                                                            {
                                                                kind: 'report',
                                                                product:
                                                                    product.slug,
                                                                question_id:
                                                                    question.id,
                                                                reason,
                                                                details,
                                                            },
                                                        )
                                                    }
                                                />
                                            </div>
                                        </article>
                                    ))
                                )}
                            </div>
                            <form
                                onSubmit={submitQuestion}
                                className="h-fit space-y-4 rounded-xl border p-5"
                            >
                                <h3 className="text-base font-semibold">
                                    Ask a question
                                </h3>
                                <Textarea
                                    required
                                    aria-label="Your question"
                                    value={questionBody}
                                    onChange={(event) =>
                                        setQuestionBody(event.target.value)
                                    }
                                    placeholder="Ask about size, fit or what is in the box"
                                />
                                {customer ? (
                                    <Button type="submit">Send question</Button>
                                ) : (
                                    <Button asChild variant="outline">
                                        <Link
                                            href={`/login?redirect=/products/${product.slug}`}
                                        >
                                            Log in to ask
                                        </Link>
                                    </Button>
                                )}
                                {questionNotice && (
                                    <p className="text-sm text-muted-foreground">
                                        {questionNotice}
                                    </p>
                                )}
                            </form>
                        </div>
                    </TabsContent>

                    <TabsContent value="shipping" className="pt-6">
                        <div className="max-w-3xl space-y-4 text-[0.95rem] leading-7 text-foreground/85">
                            <p>
                                Delivery times are confirmed by the seller after
                                you order.
                            </p>
                            <p>
                                {product.cod_available
                                    ? 'Cash on delivery is available: pay when your order arrives.'
                                    : 'Cash on delivery is not available for this product.'}
                            </p>
                            <p>
                                {product.has_return_policy ? (
                                    <Link
                                        href="/policies/return"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Read the return policy
                                    </Link>
                                ) : (
                                    'Contact the seller about returns.'
                                )}
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
