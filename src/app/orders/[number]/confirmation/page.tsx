import type {
    OrderConfirmation,
    OrderConfirmationOrder,
} from '@emporly/emporly-js';
import { Check, ExternalLink, PackageSearch, Truck } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Container } from '@/components/store/container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatDate, ORDER_STATUS, paymentLabel } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: { absolute: 'Order confirmation' },
    robots: { index: false, follow: false },
};

function isZero(amount: string): boolean {
    return Number(amount) === 0;
}

function MoneyRow({
    label,
    value,
    strong = false,
}: {
    label: ReactNode;
    value: string;
    strong?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex items-baseline justify-between gap-4 text-sm',
                strong && 'text-base font-semibold',
            )}
        >
            <span className={cn(!strong && 'text-muted-foreground')}>
                {label}
            </span>
            <span className="text-right tabular-nums">{value}</span>
        </div>
    );
}

function SellerOrder({
    order,
    confirmation,
    locale,
}: {
    order: OrderConfirmationOrder;
    confirmation: OrderConfirmation;
    locale: string;
}) {
    const status = ORDER_STATUS[order.status];
    const money = (amount: string) =>
        formatMoney(amount, order.total.currency, locale);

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
                        {confirmation.payment_status === null && (
                            <Badge
                                variant={
                                    paymentLabel(
                                        confirmation.payment_method,
                                        order.payment_status,
                                    ).tone
                                }
                            >
                                {
                                    paymentLabel(
                                        confirmation.payment_method,
                                        order.payment_status,
                                    ).label
                                }
                            </Badge>
                        )}
                        <Badge variant={status.tone}>{status.label}</Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-5">
                {order.shipment && order.shipment.status !== 'pending' && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border p-3 text-sm">
                        <PackageSearch className="size-4 shrink-0 text-muted-foreground" />
                        <span className="font-medium">
                            {order.tracking?.status_label ??
                                (order.shipment.status === 'delivered'
                                    ? 'Delivered'
                                    : 'Shipped')}
                        </span>
                        {order.shipment.carrier_name && (
                            <span className="text-muted-foreground">
                                {order.shipment.carrier_name}
                                {order.shipment.tracking_number &&
                                    ` ${order.shipment.tracking_number}`}
                            </span>
                        )}
                        {order.shipment.shipped_at && (
                            <span className="text-muted-foreground">
                                Shipped{' '}
                                {formatDate(order.shipment.shipped_at, locale)}
                            </span>
                        )}
                        {order.shipment.tracking_url && (
                            <a
                                href={order.shipment.tracking_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-primary hover:underline sm:ml-auto"
                            >
                                Track package
                                <ExternalLink className="size-3.5" />
                            </a>
                        )}
                    </div>
                )}

                {order.refunds.length > 0 && (
                    <ul className="space-y-1 rounded-lg bg-muted/60 p-3 text-sm">
                        {order.refunds.map((refund) => (
                            <li key={refund.id}>
                                Refund of {money(refund.amount.amount)}
                                {refund.refunded_at
                                    ? ` on ${formatDate(refund.refunded_at, locale)}`
                                    : ' in progress'}
                            </li>
                        ))}
                    </ul>
                )}

                {order.shipping && (
                    <div className="flex items-center gap-3 border-t pt-4 text-sm">
                        <Truck className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 font-medium">
                            {order.shipping.name}
                        </span>
                        <span className="shrink-0 font-medium">
                            {isZero(order.shipping.price.amount)
                                ? 'Free'
                                : money(order.shipping.price.amount)}
                        </span>
                    </div>
                )}

                <ul className="space-y-4">
                    {order.items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
                                {item.image && (
                                    <Image
                                        src={item.image}
                                        alt=""
                                        width={64}
                                        height={64}
                                        sizes="64px"
                                        className="size-full object-cover"
                                    />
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
                                    {money(item.unit_price.amount)}
                                </p>
                            </div>
                            <span className="shrink-0 font-medium tabular-nums">
                                {money(item.line_total.amount)}
                            </span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}

export default async function OrderConfirmationPage({
    params,
    searchParams,
}: {
    params: Promise<{ number: string }>;
    searchParams: Promise<{ token?: string }>;
}) {
    const [{ number }, { token }] = await Promise.all([params, searchParams]);

    if (!token) {
        notFound();
    }

    const ctx = await createServerEmporly();
    const confirmation = await ctx.api.orders
        .get({ number, token })
        .catch(() => null);

    if (!confirmation) {
        notFound();
    }

    const { locale } = ctx;
    const currency = confirmation.total.currency;
    const money = (amount: string) => formatMoney(amount, currency, locale);
    const paid = confirmation.payment_status
        ? paymentLabel(confirmation.payment_method, confirmation.payment_status)
        : null;
    const multiple = confirmation.orders.length > 1;
    const firstName = confirmation.customer.name.trim().split(/\s+/)[0];

    return (
        <Container className="py-8 sm:py-12">
            <div className="mx-auto max-w-3xl space-y-6">
                <section className="flex flex-col items-center text-center">
                    <span className="flex size-20 items-center justify-center rounded-full bg-success/10">
                        <span className="flex size-14 items-center justify-center rounded-full bg-success text-success-foreground">
                            <Check className="size-8" strokeWidth={3} />
                        </span>
                    </span>
                    <h1 className="mt-5 font-heading text-2xl font-semibold sm:text-3xl">
                        Thank you{firstName ? `, ${firstName}` : ''}!
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                        Your order has been placed.
                        {multiple &&
                            ` It ships from ${confirmation.orders.length} sellers, each with its own order number below.`}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1 text-sm">
                            <span className="text-muted-foreground">
                                {confirmation.is_group ? 'Checkout' : 'Order'}
                            </span>
                            <span className="font-medium">
                                {confirmation.number}
                            </span>
                        </span>
                        {paid && (
                            <Badge variant={paid.tone} className="py-1">
                                {paid.label}
                            </Badge>
                        )}
                    </div>
                    {confirmation.placed_at && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            Placed {formatDate(confirmation.placed_at, locale)}
                            {confirmation.customer.email &&
                                ` · Confirmation sent to ${confirmation.customer.email}`}
                        </p>
                    )}
                </section>

                {confirmation.orders.map((order) => (
                    <SellerOrder
                        key={order.order_number}
                        order={order}
                        confirmation={confirmation}
                        locale={locale}
                    />
                ))}

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            <MoneyRow
                                label="Subtotal"
                                value={money(confirmation.subtotal.amount)}
                            />
                            {!isZero(
                                confirmation.store_discount_total.amount,
                            ) && (
                                <MoneyRow
                                    label="Store coupons"
                                    value={`-${money(confirmation.store_discount_total.amount)}`}
                                />
                            )}
                            {confirmation.marketplace_coupon && (
                                <MoneyRow
                                    label={`Marketplace coupon${confirmation.marketplace_coupon.code ? ` (${confirmation.marketplace_coupon.code})` : ''}`}
                                    value={`-${money(confirmation.marketplace_coupon.discount_total.amount)}`}
                                />
                            )}
                            <MoneyRow
                                label="Shipping"
                                value={
                                    isZero(confirmation.shipping_total.amount)
                                        ? 'Free'
                                        : money(
                                              confirmation.shipping_total
                                                  .amount,
                                          )
                                }
                            />
                            {confirmation.landed_cost.map((line) => (
                                <MoneyRow
                                    key={line.key + line.label}
                                    label={line.label}
                                    value={money(line.amount.amount)}
                                />
                            ))}
                            <div className="my-3 border-t" />
                            <MoneyRow
                                label="Total"
                                value={money(confirmation.total.amount)}
                                strong
                            />
                            {(confirmation.duties_unpaid ||
                                confirmation.international) && (
                                <p className="mt-4 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                                    Ships internationally: import duties and
                                    taxes may be charged by the carrier on
                                    delivery.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {(confirmation.shipping_address || confirmation.notes) && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Delivery</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {confirmation.shipping_address && (
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            Shipping address
                                        </p>
                                        <address className="text-sm break-words text-muted-foreground not-italic">
                                            {[
                                                confirmation.shipping_address
                                                    .name,
                                                confirmation.shipping_address
                                                    .line1,
                                                confirmation.shipping_address
                                                    .line2,
                                                [
                                                    confirmation
                                                        .shipping_address.city,
                                                    confirmation
                                                        .shipping_address.state,
                                                    confirmation
                                                        .shipping_address
                                                        .postcode,
                                                ]
                                                    .filter(Boolean)
                                                    .join(', '),
                                                confirmation.shipping_address
                                                    .country,
                                            ]
                                                .filter(Boolean)
                                                .map((line) => (
                                                    <span
                                                        key={line}
                                                        className="block"
                                                    >
                                                        {line}
                                                    </span>
                                                ))}
                                        </address>
                                    </div>
                                )}
                                {confirmation.notes && (
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            Notes
                                        </p>
                                        <p className="text-sm whitespace-pre-line text-muted-foreground">
                                            {confirmation.notes}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
                    <Button asChild variant="outline" size="lg">
                        <Link href="/account/orders">View my orders</Link>
                    </Button>
                    <Button asChild size="lg">
                        <Link href="/shop">Continue shopping</Link>
                    </Button>
                </div>
            </div>
        </Container>
    );
}
