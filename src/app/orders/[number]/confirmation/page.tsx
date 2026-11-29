import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Order Confirmation',
    robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
    params,
    searchParams,
}: {
    params: Promise<{ number: string }>;
    searchParams: Promise<{ token?: string }>;
}) {
    const [{ number }, { token }] = await Promise.all([params, searchParams]);

    if (!token) {
        return (
            <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-4">
                <h1 className="text-2xl font-semibold">
                    Verify your order access
                </h1>
                <p className="text-sm text-muted-foreground">
                    Use the order lookup form with your email to view this
                    confirmation.
                </p>
                <Link
                    href="/orders/lookup"
                    className="inline-flex h-10 items-center rounded-lg bg-brand px-5 text-sm font-medium text-brand-foreground"
                >
                    Look up order
                </Link>
            </div>
        );
    }

    const ctx = await createServerEmporly();
    let order;

    try {
        order = await ctx.api.orders.get({ number, token });
    } catch {
        notFound();
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Order confirmation
                    </p>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        {order.number}
                    </h1>
                </div>
                <Badge variant="highlight">{order.payment_method}</Badge>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Customer</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                        <p className="font-medium">{order.customer.name}</p>
                        {order.customer.email && (
                            <p className="text-muted-foreground">
                                {order.customer.email}
                            </p>
                        )}
                        {order.customer.phone && (
                            <p className="text-muted-foreground">
                                {order.customer.phone}
                            </p>
                        )}
                    </CardContent>
                </Card>

                {order.shipping_address && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping address</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1 text-sm text-muted-foreground">
                            <p>{order.shipping_address.line1}</p>
                            {order.shipping_address.line2 && (
                                <p>{order.shipping_address.line2}</p>
                            )}
                            <p>
                                {[
                                    order.shipping_address.city,
                                    order.shipping_address.state,
                                    order.shipping_address.postcode,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}
                            </p>
                            <p>{order.shipping_address.country}</p>
                        </CardContent>
                    </Card>
                )}
            </div>

            {order.orders.map((group) => (
                <Card key={group.order_number}>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>
                                {group.seller_name} · {group.order_number}
                            </CardTitle>
                            <Badge variant="secondary">{group.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="divide-y divide-border">
                            {group.items.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 py-3 text-sm"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {item.product_name}
                                        </p>
                                        {item.variant_name && (
                                            <p className="text-xs text-muted-foreground">
                                                {item.variant_name}
                                            </p>
                                        )}
                                        <p className="text-xs text-muted-foreground">
                                            Qty {item.quantity}
                                        </p>
                                    </div>
                                    <span className="font-medium tabular-nums">
                                        {formatMoney(
                                            item.line_total.amount,
                                            item.line_total.currency,
                                            ctx.locale,
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {group.tracking?.tracking_number && (
                            <div className="rounded-lg bg-secondary p-3 text-xs">
                                Tracking: {group.tracking.tracking_number} (
                                {group.tracking.status})
                            </div>
                        )}
                    </CardContent>
                </Card>
            ))}

            <Card>
                <CardContent className="space-y-2 p-5 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="tabular-nums">
                            {formatMoney(
                                order.subtotal.amount,
                                order.subtotal.currency,
                                ctx.locale,
                            )}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span className="tabular-nums">
                            {formatMoney(
                                order.shipping_total.amount,
                                order.shipping_total.currency,
                                ctx.locale,
                            )}
                        </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 font-semibold">
                        <span>Total</span>
                        <span className="tabular-nums">
                            {formatMoney(
                                order.total.amount,
                                order.total.currency,
                                ctx.locale,
                            )}
                        </span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
