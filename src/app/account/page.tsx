import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function AccountOverviewPage() {
    const ctx = await createServerEmporly();
    const [customer, orders, addresses, subscriptions] = await Promise.all([
        ctx.api.me.get(),
        ctx.api.me.orders
            .list({ per_page: 5 })
            .catch(() => ({ data: [], meta: { total: 0 } })),
        ctx.api.me.addresses.list().catch(() => []),
        ctx.api.me.subscriptions
            .list({ per_page: 5 })
            .catch(() => ({ data: [], meta: { total: 0 } })),
    ]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Welcome back, {customer.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {customer.email}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Orders</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-baseline justify-between">
                        <span className="text-2xl font-semibold tabular-nums">
                            {orders.meta.total}
                        </span>
                        <Link
                            href="/account/orders"
                            className="text-xs font-medium underline"
                        >
                            View all
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Saved addresses</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-baseline justify-between">
                        <span className="text-2xl font-semibold tabular-nums">
                            {addresses.length}
                        </span>
                        <Link
                            href="/account/addresses"
                            className="text-xs font-medium underline"
                        >
                            Manage
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Subscriptions</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-baseline justify-between">
                        <span className="text-2xl font-semibold tabular-nums">
                            {subscriptions.meta.total}
                        </span>
                        <Link
                            href="/account/subscriptions"
                            className="text-xs font-medium underline"
                        >
                            Manage
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
