import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionFrameButton } from '@/components/store/action-frame-button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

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

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link
                        href="/account/orders"
                        className="text-xs text-muted-foreground hover:underline"
                    >
                        Back to orders
                    </Link>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Order {order.number}
                    </h1>
                </div>
                <span className="text-lg font-semibold tabular-nums">
                    {formatMoney(
                        order.total.amount,
                        order.total.currency,
                        ctx.locale,
                    )}
                </span>
            </div>

            {order.orders.map((sub) => (
                <Card key={sub.order_number}>
                    <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <CardTitle>
                                {sub.seller_name} · {sub.order_number}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">{sub.status}</Badge>
                                {sub.shipment?.status === 'delivered' &&
                                    !sub.shipment.received_at && (
                                        <ActionFrameButton
                                            label="Confirm receipt"
                                            variant="default"
                                            action={{
                                                type: 'order.confirm_receipt',
                                                order_number: sub.order_number,
                                            }}
                                        />
                                    )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <ul className="divide-y divide-border">
                            {sub.items.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {item.product_name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Qty {item.quantity}
                                        </p>
                                    </div>
                                    <span className="tabular-nums font-medium">
                                        {formatMoney(
                                            item.line_total.amount,
                                            item.line_total.currency,
                                            ctx.locale,
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
