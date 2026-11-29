import type { SubscriptionInvoice } from '@emporly/emporly-js';
import {
    ArrowLeft,
    ArrowRightLeft,
    CalendarX,
    CirclePause,
    CreditCard,
    ImageOff,
    Info,
    RotateCcw,
    TriangleAlert,
    Wallet,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ActionFrameButton } from '@/components/store/action-frame-button';
import {
    AccessDetails,
    SubscriptionManage,
} from '@/components/store/subscription-manage';
import { SubscriptionStatusBadge } from '@/components/store/subscription-parts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatDate } from '@/lib/format';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Subscription' };

type BadgeVariant =
    'success' | 'warning' | 'destructive' | 'outline' | 'secondary';

const INVOICE_VARIANT: Record<SubscriptionInvoice['status'], BadgeVariant> = {
    paid: 'success',
    open: 'warning',
    requires_action: 'warning',
    failed: 'destructive',
    void: 'outline',
    partially_refunded: 'secondary',
    refunded: 'secondary',
};

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    if (children === null || children === undefined || children === '') {
        return null;
    }

    return (
        <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium sm:text-right">{children}</dd>
        </div>
    );
}

function paymentCount(count: number): string {
    return count === 1 ? '1 payment' : `${count} payments`;
}

export default async function AccountSubscriptionDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const ctx = await createServerEmporly();
    let subscription;

    try {
        subscription = await ctx.api.me.subscriptions.get({
            subscription: Number(id),
        });
    } catch {
        notFound();
    }

    const locale = ctx.locale;
    const money = (amount: string, currency: string) =>
        formatMoney(amount, currency, locale);
    const cancelling =
        subscription.cancel_at_period_end && subscription.has_access;
    const endsAt =
        subscription.status === 'trialing'
            ? subscription.trial_ends_at
            : subscription.current_period_end;
    const paymentDue =
        subscription.status === 'past_due' ||
        subscription.status === 'incomplete';
    const openInvoice = subscription.invoices.find(
        (invoice) =>
            invoice.status === 'open' || invoice.status === 'requires_action',
    );
    const onCard = subscription.payment_method?.gateway === 'stripe';
    const pendingPlan = subscription.pending_plan;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/account/subscriptions"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    My subscriptions
                </Link>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{subscription.number}</span>
                    <SubscriptionStatusBadge subscription={subscription} />
                </div>
            </div>

            <h1 className="text-2xl font-semibold">
                {subscription.service_name}
            </h1>

            {paymentDue && (
                <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertTitle>
                        Payment needed
                        {openInvoice
                            ? `: ${money(openInvoice.total.amount, openInvoice.total.currency)}`
                            : ''}
                    </AlertTitle>
                    <AlertDescription>
                        <p>
                            {openInvoice?.status === 'requires_action'
                                ? 'Your bank asked you to confirm this payment.'
                                : `Your payment did not go through.${subscription.next_retry_at ? ` We will try again on ${formatDate(subscription.next_retry_at, locale)}.` : ''}`}
                        </p>
                        <ActionFrameButton
                            label="Pay now"
                            variant="default"
                            className="mt-2"
                            action={{
                                type: 'subscription.pay',
                                subscription_id: subscription.id,
                            }}
                        />
                    </AlertDescription>
                </Alert>
            )}

            {cancelling && (
                <Alert variant="warning">
                    <Info />
                    <AlertTitle>
                        Ends{' '}
                        {endsAt
                            ? `on ${formatDate(endsAt, locale)}`
                            : 'with this period'}
                    </AlertTitle>
                    <AlertDescription>
                        <p>
                            You cancelled this subscription. You keep access
                            until then and will not be charged again.
                        </p>
                        {subscription.can_reactivate && (
                            <ActionFrameButton
                                label="Keep my subscription"
                                variant="default"
                                className="mt-2"
                                action={{
                                    type: 'subscription.reactivate',
                                    subscription_id: subscription.id,
                                }}
                            >
                                <RotateCcw />
                                Keep my subscription
                            </ActionFrameButton>
                        )}
                    </AlertDescription>
                </Alert>
            )}

            {subscription.pending_price &&
                subscription.price_change_effective_at && (
                    <Alert>
                        <Info />
                        <AlertTitle>Price change</AlertTitle>
                        <AlertDescription>
                            From{' '}
                            {formatDate(
                                subscription.price_change_effective_at,
                                locale,
                            )}{' '}
                            the price becomes{' '}
                            {money(
                                subscription.pending_price.amount,
                                subscription.pending_price.currency,
                            )}{' '}
                            {subscription.interval_label} (now{' '}
                            {money(
                                subscription.unit_price.amount,
                                subscription.unit_price.currency,
                            )}
                            ). You can cancel before then.
                        </AlertDescription>
                    </Alert>
                )}

            {pendingPlan && (
                <Alert>
                    <ArrowRightLeft />
                    <AlertTitle>
                        Moving to {pendingPlan.name}
                        {pendingPlan.effective_at
                            ? ` on ${formatDate(pendingPlan.effective_at, locale)}`
                            : ''}
                    </AlertTitle>
                    <AlertDescription>
                        <p>
                            When this period ends you switch to{' '}
                            {pendingPlan.name} at{' '}
                            {money(
                                pendingPlan.price.amount,
                                pendingPlan.price.currency,
                            )}{' '}
                            {pendingPlan.interval_label}. Until then nothing
                            changes.
                        </p>
                        <ActionFrameButton
                            label={`Keep ${subscription.plan_name}`}
                            className="mt-2"
                            action={{
                                type: 'subscription.withdraw_plan_change',
                                subscription_id: subscription.id,
                            }}
                        >
                            <RotateCcw />
                            Keep {subscription.plan_name}
                        </ActionFrameButton>
                    </AlertDescription>
                </Alert>
            )}

            {subscription.skip_next_period && (
                <Alert>
                    <CalendarX />
                    <AlertTitle>Next payment skipped</AlertTitle>
                    <AlertDescription>
                        <p>
                            {subscription.current_period_end
                                ? `From ${formatDate(subscription.current_period_end, locale)} your subscription pauses for one period: no payment and no access.`
                                : 'Your subscription pauses for one period: no payment and no access.'}
                            {subscription.next_charge
                                ? ` It starts again on ${formatDate(subscription.next_charge.at, locale)}.`
                                : ''}
                        </p>
                        <ActionFrameButton
                            label="Do not skip"
                            className="mt-2"
                            action={{
                                type: 'subscription.undo_skip',
                                subscription_id: subscription.id,
                            }}
                        >
                            <RotateCcw />
                            Do not skip
                        </ActionFrameButton>
                    </AlertDescription>
                </Alert>
            )}

            {subscription.status === 'paused' && (
                <Alert variant="warning">
                    <CirclePause />
                    <AlertTitle>Paused</AlertTitle>
                    <AlertDescription>
                        {subscription.pause_reason_label ??
                            'This subscription is paused.'}{' '}
                        Nothing is charged and access is off while it is paused.
                        {subscription.resume_at
                            ? ` It starts again on ${formatDate(subscription.resume_at, locale)}.`
                            : ''}
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="min-w-0 space-y-6">
                    <Card>
                        <CardContent className="flex items-center gap-4">
                            {subscription.cover_image ? (
                                <Image
                                    src={subscription.cover_image}
                                    alt=""
                                    width={64}
                                    height={64}
                                    sizes="64px"
                                    className="size-16 shrink-0 rounded-lg border bg-muted object-cover"
                                />
                            ) : (
                                <span className="flex size-16 shrink-0 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                                    <ImageOff className="size-5" />
                                </span>
                            )}
                            <div className="min-w-0">
                                <p className="font-semibold">
                                    <Link
                                        href={`/services/${subscription.service_slug}`}
                                        className="hover:underline"
                                    >
                                        {subscription.service_name}
                                    </Link>
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {subscription.plan_name} plan ·{' '}
                                    {subscription.store_name}
                                </p>
                                <p className="text-sm">
                                    <span className="font-medium tabular-nums">
                                        {money(
                                            subscription.unit_price.amount,
                                            subscription.unit_price.currency,
                                        )}
                                    </span>{' '}
                                    <span className="text-muted-foreground">
                                        {subscription.interval_label}
                                    </span>
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {subscription.status !== 'cancelled' &&
                        subscription.status !== 'expired' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Your access</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <AccessDetails
                                        items={subscription.access_details}
                                        storeName={subscription.store_name}
                                    />
                                </CardContent>
                            </Card>
                        )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Billing</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="divide-y">
                                <DetailRow label="Price">
                                    {money(
                                        subscription.unit_price.amount,
                                        subscription.unit_price.currency,
                                    )}{' '}
                                    {subscription.interval_label}
                                </DetailRow>
                                <DetailRow label="Next charge">
                                    {subscription.next_charge
                                        ? `${money(subscription.next_charge.amount.amount, subscription.next_charge.amount.currency)} on ${formatDate(subscription.next_charge.at, locale)}`
                                        : null}
                                </DetailRow>
                                {subscription.trial_ends_at &&
                                    subscription.status === 'trialing' && (
                                        <DetailRow label="Free trial ends">
                                            {formatDate(
                                                subscription.trial_ends_at,
                                                locale,
                                            )}
                                        </DetailRow>
                                    )}
                                {subscription.current_period_start &&
                                    subscription.current_period_end && (
                                        <DetailRow label="Current period">
                                            {formatDate(
                                                subscription.current_period_start,
                                                locale,
                                            )}{' '}
                                            to{' '}
                                            {formatDate(
                                                subscription.current_period_end,
                                                locale,
                                            )}
                                        </DetailRow>
                                    )}
                                <DetailRow label="Payments made">
                                    {String(subscription.cycles_billed)}
                                </DetailRow>
                                {subscription.min_cycles !== null &&
                                    subscription.min_cycles > 1 && (
                                        <DetailRow label="Minimum term">
                                            {paymentCount(
                                                subscription.min_cycles,
                                            )}
                                        </DetailRow>
                                    )}
                                {subscription.max_cycles !== null && (
                                    <DetailRow label="Fixed term">
                                        Ends after{' '}
                                        {paymentCount(subscription.max_cycles)}
                                    </DetailRow>
                                )}
                                <DetailRow label="If you cancel">
                                    {subscription.cancel_refund_label}
                                </DetailRow>
                                {subscription.ended_at && (
                                    <DetailRow label="Ended">
                                        {formatDate(
                                            subscription.ended_at,
                                            locale,
                                        )}
                                    </DetailRow>
                                )}
                            </dl>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Invoices</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {subscription.invoices.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No invoices yet.
                                </p>
                            ) : (
                                <ul className="divide-y rounded-lg border">
                                    {subscription.invoices.map((invoice) => (
                                        <li
                                            key={invoice.id}
                                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                        >
                                            <div className="min-w-0 space-y-0.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-medium break-all">
                                                        {invoice.number}
                                                    </span>
                                                    <Badge
                                                        variant={
                                                            INVOICE_VARIANT[
                                                                invoice.status
                                                            ]
                                                        }
                                                    >
                                                        {invoice.status_label}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {invoice.type_label}
                                                    {invoice.period_start &&
                                                        invoice.period_end &&
                                                        ` · ${formatDate(invoice.period_start, locale)} to ${formatDate(invoice.period_end, locale)}`}
                                                    {invoice.paid_at &&
                                                        ` · Paid ${formatDate(invoice.paid_at, locale)}`}
                                                </p>
                                            </div>
                                            <span className="text-sm font-semibold tabular-nums">
                                                {money(
                                                    invoice.total.amount,
                                                    invoice.total.currency,
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment method</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {subscription.payment_method ? (
                                <p className="flex items-center gap-2 text-sm">
                                    {onCard ? (
                                        <CreditCard className="size-4 shrink-0 text-muted-foreground" />
                                    ) : (
                                        <Wallet className="size-4 shrink-0 text-muted-foreground" />
                                    )}
                                    <span className="min-w-0 font-medium">
                                        {subscription.payment_method.summary}
                                    </span>
                                    {subscription.payment_method.expired && (
                                        <Badge variant="destructive">
                                            Expired
                                        </Badge>
                                    )}
                                </p>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No payment method saved.
                                </p>
                            )}
                            {onCard && (
                                <ActionFrameButton
                                    label="Update payment card"
                                    className="w-full"
                                    action={{
                                        type: 'subscription.update_card',
                                        subscription_id: subscription.id,
                                    }}
                                />
                            )}
                        </CardContent>
                    </Card>

                    <SubscriptionManage subscription={subscription} />
                </div>
            </div>
        </div>
    );
}
