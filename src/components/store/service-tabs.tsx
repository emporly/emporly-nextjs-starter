'use client';

import type { RatingCount, Review } from '@emporly/emporly-js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RatingSummary, ReviewCard } from './reviews';

export function ServiceTabs({
    slug,
    descriptionHtml,
    reviews,
    reviewCount,
    averageRating,
    ratingCounts,
    sellerName,
}: {
    slug: string;
    descriptionHtml: string;
    reviews: Review[];
    reviewCount: number;
    averageRating: number | null;
    ratingCounts: RatingCount[];
    sellerName: string;
}) {
    return (
        <Tabs
            defaultValue="description"
            id="reviews"
            className="mt-12 md:mt-16"
        >
            <TabsList
                variant="line"
                className="h-auto w-full scrollbar-none justify-start overflow-x-auto border-b pb-0"
            >
                <TabsTrigger value="description" className="flex-none px-4">
                    Description
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex-none px-4">
                    Reviews ({reviewCount})
                </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="pt-6">
                {descriptionHtml ? (
                    <div
                        className="prose prose-base max-w-3xl break-words text-foreground/85 dark:prose-invert"
                        dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                    />
                ) : (
                    <p className="text-sm text-muted-foreground">
                        The seller hasn&apos;t added a description yet.
                    </p>
                )}
            </TabsContent>

            <TabsContent value="reviews" className="pt-6">
                <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
                    <RatingSummary
                        average={averageRating}
                        total={reviewCount}
                        counts={ratingCounts}
                    />
                    <div className="min-w-0">
                        {reviews.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No reviews yet. Subscribers can review it after
                                their first payment.
                            </p>
                        ) : (
                            reviews.map((review) => (
                                <ReviewCard
                                    key={review.id}
                                    review={review}
                                    sellerName={sellerName}
                                    report={(reason, details) =>
                                        fetch('/api/reviews', {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type':
                                                    'application/json',
                                            },
                                            body: JSON.stringify({
                                                kind: 'report_service_review',
                                                slug,
                                                review_id: review.id,
                                                reason,
                                                details,
                                            }),
                                        })
                                    }
                                />
                            ))
                        )}
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    );
}
