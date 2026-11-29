import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage() {
    const ctx = await createServerEmporly();
    const orders = await ctx.api.me.orders.list({ per_page: 20 });

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>

            {orders.data.length === 0 ? (
                <Card>
                    <CardContent className="p-8 text-center text-sm text-muted-foreground">
                        You have not placed any orders yet.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {orders.data.map((group) => (
                        <Link
                            key={group.number}
                            href={`/account/orders/${encodeURIComponent(group.number)}`}
                            className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-semibold">
                                        {group.number}
                                    </p>
                                    {group.placed_at && (
                                        <p className="text-xs text-muted-foreground">
                                            Placed{' '}
                                            {group.placed_at.slice(0, 10)}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge variant="secondary">
                                        {group.payment_method}
                                    </Badge>
                                    <span className="font-semibold tabular-nums">
                                        {formatMoney(
                                            group.total.amount,
                                            group.total.currency,
                                            ctx.locale,
                                        )}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
