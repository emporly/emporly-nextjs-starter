'use client';

import type { RatingCount, Review } from '@emporly/emporly-js';
import { BadgeCheck, Star, Store as StoreIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';
import { RatingStars } from './rating-stars';
import { ReportDialog, type ReportReason } from './report-dialog';
import { useStore } from './store-context';

export const REVIEW_REPORT_REASONS: ReportReason[] = [
    { value: 'spam', label: 'Spam or advertising' },
    { value: 'offensive', label: 'Offensive or abusive' },
    { value: 'off_topic', label: 'Not about this item' },
    { value: 'fake', label: 'Looks fake' },
    { value: 'private_info', label: 'Shares private information' },
    { value: 'other', label: 'Something else' },
];

export function RatingSummary({
    average,
    total,
    counts,
}: {
    average: number | null;
    total: number;
    counts: RatingCount[];
}) {
    return (
        <div className="space-y-4 rounded-xl border p-5">
            <div className="flex items-end gap-3">
                <span className="font-heading text-4xl font-semibold tabular-nums">
                    {average !== null ? average.toFixed(1) : '0.0'}
                </span>
                <div className="pb-1">
                    <RatingStars rating={average ?? 0} size="md" />
                    <p className="mt-1 text-xs text-muted-foreground">
                        {total === 1 ? '1 review' : `${total} reviews`}
                    </p>
                </div>
            </div>
            <ul className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                    const count =
                        counts.find((item) => item.rating === star)?.count ?? 0;
                    const percent =
                        total > 0 ? Math.round((count / total) * 100) : 0;

                    return (
                        <li
                            key={star}
                            className="flex items-center gap-3 text-sm"
                            aria-label={`${star} star reviews: ${count} (${percent}%)`}
                        >
                            <span className="flex w-8 shrink-0 items-center gap-1 font-medium tabular-nums">
                                {star}
                                <Star
                                    className="size-3.5 fill-warning text-warning"
                                    aria-hidden
                                />
                            </span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                <span
                                    className="block h-full rounded-full bg-warning"
                                    style={{ width: `${percent}%` }}
                                />
                            </span>
                            <span className="w-16 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                                {count} ({percent}%)
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export function ReviewCard({
    review,
    sellerName,
    report,
}: {
    review: Review;
    sellerName: string;
    report: (reason: string, details: string | null) => Promise<Response>;
}) {
    const { locale } = useStore();
    const subscriber = review.verified_as === 'subscriber';
    const initial = review.author_name?.trim().charAt(0).toUpperCase();

    return (
        <article className="border-b py-5 first:pt-0 last:border-b-0">
            <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                    {initial ?? '?'}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-medium">
                            {review.author_name ??
                                (subscriber
                                    ? 'Verified subscriber'
                                    : 'Verified buyer')}
                        </span>
                        <Badge
                            variant="secondary"
                            className="gap-1 text-xs font-normal"
                        >
                            <BadgeCheck className="size-3.5 text-success" />
                            {subscriber
                                ? 'Verified subscriber'
                                : 'Verified purchase'}
                        </Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <span className="text-xs text-muted-foreground">
                            {formatDate(review.created_at, locale)}
                        </span>
                    </div>
                </div>
            </div>

            {review.comment && (
                <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-line text-foreground/90 sm:pl-13">
                    {review.comment}
                </p>
            )}

            {review.reply && (
                <div className="mt-3 rounded-lg border-l-2 border-primary bg-muted/60 p-3 text-sm sm:ml-13">
                    <p className="flex items-center gap-1.5 text-xs font-medium">
                        <StoreIcon
                            className="size-3.5 text-muted-foreground"
                            aria-hidden
                        />
                        Response from {sellerName}
                        {review.reply.edited_at && (
                            <span className="font-normal text-muted-foreground">
                                (edited)
                            </span>
                        )}
                    </p>
                    <p className="mt-1 break-words whitespace-pre-line text-muted-foreground">
                        {review.reply.body}
                    </p>
                </div>
            )}

            <div className="mt-2 flex justify-end">
                <ReportDialog
                    title="Report this review"
                    reasons={REVIEW_REPORT_REASONS}
                    send={report}
                />
            </div>
        </article>
    );
}
