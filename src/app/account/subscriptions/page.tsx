import { ChevronRight, ImageOff, Repeat } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ListPagination } from '@/components/store/list-pagination';
import {
    SubscriptionStatusBadge,
    subscriptionNextLine,
} from '@/components/store/subscription-parts';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'My subscriptions' };

export default async function AccountSubscriptionsPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;
    const ctx = await createServerEmporly();
    const list = await ctx.api.me.subscriptions.list({ page, per_page: 20 });

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">My subscriptions</h1>

            {list.data.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <Repeat className="size-6" />
                        </span>
                        <p className="font-medium">No subscriptions yet</p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Memberships, software and services you subscribe to
                            while logged in show up here, with everything you
                            need to manage them.
                        </p>
                        <Button asChild>
                            <Link href="/services">Browse services</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <ul className="space-y-3">
                    {list.data.map((subscription) => (
                        <li key={subscription.id}>
                            <Card className="py-0">
                                <Link
                                    href={`/account/subscriptions/${subscription.id}`}
                                    className="flex items-center gap-4 rounded-xl px-4 py-4 transition-colors hover:bg-muted/40 sm:px-5"
                                >
                                    {subscription.cover_image ? (
                                        <Image
                                            src={subscription.cover_image}
                                            alt=""
                                            width={56}
                                            height={56}
                                            sizes="56px"
                                            loading="lazy"
                                            className="size-14 shrink-0 rounded-lg border bg-muted object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                                            <ImageOff className="size-5" />
                                        </span>
                                    )}
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="truncate font-medium">
                                                {subscription.service_name}
                                            </span>
                                            <SubscriptionStatusBadge
                                                subscription={subscription}
                                            />
                                        </div>
                                        <p className="text-xs break-words text-muted-foreground">
                                            {subscription.plan_name} ·{' '}
                                            {subscription.store_name} ·{' '}
                                            {subscription.number}
                                        </p>
                                        <p className="text-sm">
                                            <span className="font-medium tabular-nums">
                                                {formatMoney(
                                                    subscription.unit_price
                                                        .amount,
                                                    subscription.unit_price
                                                        .currency,
                                                    ctx.locale,
                                                )}
                                            </span>{' '}
                                            <span className="text-muted-foreground">
                                                {subscription.interval_label}
                                            </span>
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {subscriptionNextLine(
                                                subscription,
                                                ctx.locale,
                                            )}
                                        </p>
                                    </div>
                                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                                </Link>
                            </Card>
                        </li>
                    ))}
                </ul>
            )}

            <div className="mt-6">
                <ListPagination
                    currentPage={list.meta.current_page}
                    lastPage={list.meta.last_page}
                    total={list.meta.total}
                    itemLabel={
                        list.meta.total === 1 ? 'subscription' : 'subscriptions'
                    }
                    hrefFor={(target) =>
                        target > 1
                            ? `/account/subscriptions?page=${target}`
                            : '/account/subscriptions'
                    }
                />
            </div>
        </>
    );
}
