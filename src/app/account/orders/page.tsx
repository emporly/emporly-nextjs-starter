import type { OrderSummary, OrderSummaryOrder } from '@emporly/emporly-js';
import { Package } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ListPagination } from '@/components/store/list-pagination';
import {
    deliveryEstimate,
    PaymentBadge,
    RefundLines,
    shippingAddressLines,
    TrackingStatusLine,
} from '@/components/store/order-parts';
import {
    OrderRowActions,
    RequestLines,
} from '@/components/store/order-row-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatDate, ORDER_STATUS } from '@/lib/format';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'My orders' };

const MAX_THUMBNAILS = 4;

export default async function AccountOrdersPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;
    const ctx = await createServerEmporly();
    const orders = await ctx.api.me.orders.list({ page, per_page: 10 });

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">My orders</h1>

            {orders.data.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <Package className="size-6" />
                        </span>
                        <p className="font-medium">No orders yet</p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Orders you place on this store while logged in show
                            up here.
                        </p>
                        <Button asChild>
                            <Link href="/shop">Start shopping</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {orders.data.map((purchase) => (
                        <PurchaseCard
                            key={purchase.number}
                            purchase={purchase}
                            locale={ctx.locale}
                        />
                    ))}
                </div>
            )}

            <div className="mt-6">
                <ListPagination
                    currentPage={orders.meta.current_page}
                    lastPage={orders.meta.last_page}
                    total={orders.meta.total}
                    itemLabel={orders.meta.total === 1 ? 'order' : 'orders'}
                    hrefFor={(target) =>
                        target > 1
                            ? `/account/orders?page=${target}`
                            : '/account/orders'
                    }
                />
            </div>
        </>
    );
}

function PurchaseCard({
    purchase,
    locale,
}: {
    purchase: OrderSummary;
    locale: string;
}) {
    const money = (amount: string, currency: string) =>
        formatMoney(amount, currency, locale);
    const detailsHref = `/account/orders/${encodeURIComponent(purchase.number)}`;

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/40 px-4 py-3 sm:px-5">
                <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{purchase.number}</span>
                        {purchase.payment_status && (
                            <PaymentBadge
                                method={purchase.payment_method}
                                status={purchase.payment_status}
                            />
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {purchase.placed_at &&
                            `Placed ${formatDate(purchase.placed_at, locale)}`}
                        {purchase.orders.length > 1 &&
                            ` · ${purchase.orders.length} sellers`}
                    </p>
                    {purchase.shipping_address && (
                        <p className="text-xs break-words text-muted-foreground">
                            Ships to{' '}
                            {shippingAddressLines(
                                purchase.shipping_address,
                            ).join(', ')}
                        </p>
                    )}
                    {purchase.landed_cost.map((line) => (
                        <p
                            key={line.key + line.label}
                            className="text-xs text-muted-foreground"
                        >
                            {line.label}:{' '}
                            {money(line.amount.amount, line.amount.currency)}
                        </p>
                    ))}
                    {purchase.orders.some(
                        (order) => order.shipping?.international,
                    ) &&
                        !purchase.landed_cost.some(
                            (line) => line.key === 'duties',
                        ) && (
                            <p className="text-xs text-muted-foreground">
                                Ships internationally: import duties and taxes
                                may be charged by the carrier on delivery.
                            </p>
                        )}
                    {Number(purchase.discount_total.amount) > 0 && (
                        <p className="text-xs text-muted-foreground">
                            Saved{' '}
                            {money(
                                purchase.discount_total.amount,
                                purchase.discount_total.currency,
                            )}{' '}
                            with coupons
                            {purchase.marketplace_coupon &&
                                ` · marketplace coupon${purchase.marketplace_coupon.code ? ` ${purchase.marketplace_coupon.code}` : ''}: -${money(purchase.marketplace_coupon.discount_total.amount, purchase.marketplace_coupon.discount_total.currency)}`}
                        </p>
                    )}
                </div>
                <div className="flex w-full items-baseline justify-between gap-2 sm:block sm:w-auto sm:text-right">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-semibold tabular-nums">
                        {money(purchase.total.amount, purchase.total.currency)}
                    </p>
                </div>
            </div>

            <ul className="divide-y">
                {purchase.orders.map((order) => (
                    <SellerOrderRow
                        key={order.order_number}
                        order={order}
                        detailsHref={detailsHref}
                        locale={locale}
                        paymentMethod={
                            purchase.payment_status === null
                                ? purchase.payment_method
                                : null
                        }
                    />
                ))}
            </ul>
        </Card>
    );
}

function SellerOrderRow({
    order,
    detailsHref,
    locale,
    paymentMethod,
}: {
    order: OrderSummaryOrder;
    detailsHref: string;
    locale: string;
    paymentMethod: OrderSummary['payment_method'] | null;
}) {
    const extra = Math.max(0, order.items_count - order.thumbnails.length);
    const status = ORDER_STATUS[order.status];
    const estimate = order.shipping
        ? deliveryEstimate(order.shipping.min_days, order.shipping.max_days)
        : null;

    return (
        <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                        {order.vendor_name || order.store_name}
                    </span>
                    <Badge variant={status.tone}>{status.label}</Badge>
                    {paymentMethod && (
                        <PaymentBadge
                            method={paymentMethod}
                            status={order.payment_status}
                        />
                    )}
                    {order.shipment_status &&
                        order.shipment_status.value !== 'pending' && (
                            <Badge variant="secondary">
                                {order.shipment_status.label}
                            </Badge>
                        )}
                </div>
                <p className="text-xs text-muted-foreground">
                    {order.order_number} · {order.items_count}{' '}
                    {order.items_count === 1 ? 'item' : 'items'} ·{' '}
                    {formatMoney(
                        order.total.amount,
                        order.total.currency,
                        locale,
                    )}
                </p>
                {order.shipping && (
                    <p className="text-xs text-muted-foreground">
                        {order.shipping.name}
                        {estimate && ` (${estimate})`}:{' '}
                        {Number(order.shipping.price.amount) === 0
                            ? 'Free'
                            : formatMoney(
                                  order.shipping.price.amount,
                                  order.shipping.price.currency,
                                  locale,
                              )}
                    </p>
                )}
                {order.tracking && (
                    <div className="space-y-1 text-xs">
                        <TrackingStatusLine
                            tracking={order.tracking}
                            locale={locale}
                            className="flex items-start gap-1.5"
                        />
                        {order.tracking.tracking_number && (
                            <p className="break-words text-muted-foreground">
                                {order.tracking.carrier_name ?? 'Tracking'}{' '}
                                {order.tracking.tracking_number}
                                {order.tracking.tracking_url && (
                                    <>
                                        {' · '}
                                        <a
                                            href={order.tracking.tracking_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-primary hover:underline"
                                        >
                                            Track package
                                        </a>
                                    </>
                                )}
                            </p>
                        )}
                    </div>
                )}
                <RefundLines
                    refunds={order.refunds}
                    locale={locale}
                    className="text-xs text-muted-foreground"
                />
                <RequestLines order={order} />
                {order.thumbnails.length > 0 && (
                    <div className="flex items-center gap-2">
                        {order.thumbnails
                            .slice(0, MAX_THUMBNAILS)
                            .map((src, index) => (
                                <Image
                                    key={`${src}-${index}`}
                                    src={src}
                                    alt=""
                                    width={48}
                                    height={48}
                                    sizes="48px"
                                    loading="lazy"
                                    className="size-12 rounded-md border bg-muted object-cover"
                                />
                            ))}
                        {extra > 0 && (
                            <span className="flex size-12 items-center justify-center rounded-md border bg-muted text-xs font-medium text-muted-foreground">
                                +{extra}
                            </span>
                        )}
                    </div>
                )}
            </div>
            <OrderRowActions order={order} detailsHref={detailsHref} />
        </li>
    );
}
