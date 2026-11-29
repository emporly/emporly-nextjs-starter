import type { OrderConfirmationOrder } from '@emporly/emporly-js';
import { ArrowLeft, PackageCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionFrameButton } from '@/components/store/action-frame-button';
import { ImagePlaceholder } from '@/components/store/image-placeholder';
import {
    deliveryEstimate,
    PaymentBadge,
    RefundLines,
    shippingAddressLines,
    TrackingStatusLine,
} from '@/components/store/order-parts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatDate, ORDER_STATUS, PAYMENT_METHODS } from '@/lib/format';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ number: string }>;
}): Promise<Metadata> {
    const { number } = await params;

    return { title: `Order ${decodeURIComponent(number)}` };
}

function SummaryRow({
    label,
    value,
    strong = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <dt className={strong ? 'font-medium' : 'text-muted-foreground'}>
                {label}
            </dt>
            <dd
                className={
                    strong
                        ? 'font-semibold tabular-nums'
                        : 'tabular-nums text-foreground'
                }
            >
                {value}
            </dd>
        </div>
    );
}

export default async function AccountOrderDetailPage({
    params,
}: {
    params: Promise<{ number: string }>;
}) {
    const { number } = await params;
    const ctx = await createServerEmporly();
    let order;

    try {
        order = await ctx.api.me.orders.get({ number });
    } catch {
        notFound();
    }

    const money = (amount: string, currency: string) =>
        formatMoney(amount, currency, ctx.locale);

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Link
                    href="/account/orders"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    My orders
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-semibold break-all">
                        Order {order.number}
                    </h1>
                    {order.payment_status && (
                        <PaymentBadge
                            method={order.payment_method}
                            status={order.payment_status}
                        />
                    )}
                </div>
                {order.placed_at && (
                    <p className="text-sm text-muted-foreground">
                        Placed {formatDate(order.placed_at, ctx.locale)}
                        {order.orders.length > 1 &&
                            ` · ${order.orders.length} sellers`}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="min-w-0 space-y-6">
                    {order.orders.map((sub) => (
                        <SellerOrderCard
                            key={sub.order_number}
                            order={sub}
                            locale={ctx.locale}
                            paymentMethod={
                                order.payment_status === null
                                    ? order.payment_method
                                    : null
                            }
                        />
                    ))}
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-2 text-sm">
                                <SummaryRow
                                    label="Subtotal"
                                    value={money(
                                        order.subtotal.amount,
                                        order.subtotal.currency,
                                    )}
                                />
                                {Number(order.discount_total.amount) > 0 && (
                                    <SummaryRow
                                        label={
                                            order.marketplace_coupon?.code
                                                ? `Discount (${order.marketplace_coupon.code})`
                                                : 'Discount'
                                        }
                                        value={`-${money(order.discount_total.amount, order.discount_total.currency)}`}
                                    />
                                )}
                                <SummaryRow
                                    label="Shipping"
                                    value={
                                        Number(order.shipping_total.amount) ===
                                        0
                                            ? 'Free'
                                            : money(
                                                  order.shipping_total.amount,
                                                  order.shipping_total.currency,
                                              )
                                    }
                                />
                                {order.landed_cost.map((line) => (
                                    <SummaryRow
                                        key={line.key + line.label}
                                        label={line.label}
                                        value={money(
                                            line.amount.amount,
                                            line.amount.currency,
                                        )}
                                    />
                                ))}
                                <div className="border-t pt-2">
                                    <SummaryRow
                                        label="Total"
                                        value={money(
                                            order.total.amount,
                                            order.total.currency,
                                        )}
                                        strong
                                    />
                                </div>
                            </dl>
                            {order.international && order.duties_unpaid && (
                                <p className="mt-3 text-xs text-muted-foreground">
                                    Ships internationally: import duties and
                                    taxes may be charged by the carrier on
                                    delivery.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            {PAYMENT_METHODS[order.payment_method].label}
                        </CardContent>
                    </Card>

                    {order.shipping_address && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Shipping address</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-0.5 text-sm break-words">
                                {shippingAddressLines(
                                    order.shipping_address,
                                ).map((line) => (
                                    <p key={line}>{line}</p>
                                ))}
                                {order.shipping_address.phone && (
                                    <p className="text-muted-foreground">
                                        {order.shipping_address.phone}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {order.notes && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Your note</CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm break-words whitespace-pre-wrap text-muted-foreground">
                                {order.notes}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}

function SellerOrderCard({
    order,
    locale,
    paymentMethod,
}: {
    order: OrderConfirmationOrder;
    locale: string;
    paymentMethod: Parameters<typeof PaymentBadge>[0]['method'] | null;
}) {
    const status = ORDER_STATUS[order.status];
    const money = (amount: string, currency: string) =>
        formatMoney(amount, currency, locale);
    const shipment = order.shipment;
    const canConfirmReceipt =
        shipment?.status === 'delivered' && !shipment.received_at;
    const estimate = order.shipping
        ? deliveryEstimate(order.shipping.min_days, order.shipping.max_days)
        : null;

    return (
        <Card>
            <CardHeader className="gap-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <CardTitle className="truncate">
                            {order.seller_name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Order {order.order_number}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {paymentMethod && (
                            <PaymentBadge
                                method={paymentMethod}
                                status={order.payment_status}
                            />
                        )}
                        <Badge variant={status.tone}>{status.label}</Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-5">
                {shipment && shipment.status !== 'pending' && (
                    <div className="space-y-1 rounded-lg border p-3 text-sm">
                        <p className="font-medium">
                            {shipment.status === 'delivered'
                                ? `Delivered${shipment.delivered_at ? ` ${formatDate(shipment.delivered_at, locale)}` : ''}`
                                : shipment.status === 'returned'
                                  ? 'Returned to the store'
                                  : `Shipped${shipment.shipped_at ? ` ${formatDate(shipment.shipped_at, locale)}` : ''}`}
                        </p>
                        {order.tracking && (
                            <TrackingStatusLine
                                tracking={order.tracking}
                                locale={locale}
                            />
                        )}
                        {shipment.tracking_number && (
                            <p className="break-words text-muted-foreground">
                                {shipment.carrier_name ?? 'Tracking'}{' '}
                                {shipment.tracking_number}
                                {shipment.tracking_url && (
                                    <>
                                        {' · '}
                                        <a
                                            href={shipment.tracking_url}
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

                {canConfirmReceipt && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                        <span>Has your order arrived? Let the store know.</span>
                        <ActionFrameButton
                            label="Confirm receipt"
                            variant="default"
                            action={{
                                type: 'order.confirm_receipt',
                                order_number: order.order_number,
                            }}
                        />
                    </div>
                )}

                {shipment?.received_at && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <PackageCheck className="size-4 shrink-0 text-success" />
                        {shipment.received_by === 'automatic'
                            ? `Marked as received ${formatDate(shipment.received_at, locale)}`
                            : `You confirmed receipt ${formatDate(shipment.received_at, locale)}`}
                    </p>
                )}

                {order.refunds.length > 0 && (
                    <RefundLines
                        refunds={order.refunds}
                        locale={locale}
                        className="rounded-lg bg-muted/60 p-3 text-sm"
                    />
                )}

                {order.shipping && (
                    <p className="text-sm text-muted-foreground">
                        {order.shipping.name}
                        {estimate && ` (${estimate})`}:{' '}
                        {Number(order.shipping.price.amount) === 0
                            ? 'Free'
                            : money(
                                  order.shipping.price.amount,
                                  order.shipping.price.currency,
                              )}
                    </p>
                )}

                <ul className="space-y-4 border-t pt-5">
                    {order.items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                            <span className="size-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
                                {item.image ? (
                                    <Image
                                        src={item.image}
                                        alt=""
                                        width={64}
                                        height={64}
                                        sizes="64px"
                                        loading="lazy"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <ImagePlaceholder />
                                )}
                            </span>
                            <div className="min-w-0 flex-1">
                                {item.product_slug ? (
                                    <Link
                                        href={`/products/${item.product_slug}`}
                                        className="line-clamp-2 font-medium hover:underline"
                                    >
                                        {item.product_name}
                                    </Link>
                                ) : (
                                    <p className="line-clamp-2 font-medium">
                                        {item.product_name}
                                    </p>
                                )}
                                {item.variant_name && (
                                    <p className="text-sm text-muted-foreground">
                                        {item.variant_name}
                                    </p>
                                )}
                                <p className="text-sm text-muted-foreground">
                                    {item.quantity} &times;{' '}
                                    {money(
                                        item.unit_price.amount,
                                        item.unit_price.currency,
                                    )}
                                </p>
                            </div>
                            <span className="shrink-0 text-sm font-medium tabular-nums">
                                {money(
                                    item.line_total.amount,
                                    item.line_total.currency,
                                )}
                            </span>
                        </li>
                    ))}
                </ul>

                <dl className="space-y-1.5 border-t pt-4 text-sm">
                    <SummaryRow
                        label="Subtotal"
                        value={money(
                            order.subtotal.amount,
                            order.subtotal.currency,
                        )}
                    />
                    {Number(order.discount_total.amount) > 0 && (
                        <SummaryRow
                            label={
                                order.coupon_code
                                    ? `Discount (${order.coupon_code})`
                                    : 'Discount'
                            }
                            value={`-${money(order.discount_total.amount, order.discount_total.currency)}`}
                        />
                    )}
                    <SummaryRow
                        label="Order total"
                        value={money(order.total.amount, order.total.currency)}
                        strong
                    />
                </dl>
            </CardContent>
        </Card>
    );
}
