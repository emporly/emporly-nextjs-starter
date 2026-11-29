import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

export default async function AccountSubscriptionsPage() {
    const ctx = await createServerEmporly();
    const list = await ctx.api.me.subscriptions.list({ per_page: 20 });

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">
                Subscriptions
            </h1>

            {list.data.length === 0 ? (
                <Card>
                    <CardContent className="p-8 text-center text-sm text-muted-foreground">
                        No active or past subscriptions yet.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {list.data.map((sub) => (
                        <Link
                            key={sub.id}
                            href={`/account/subscriptions/${sub.id}`}
                            className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-semibold">
                                        {sub.service_name} · {sub.plan_name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {sub.number} · {sub.store_name}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge variant="secondary">
                                        {sub.status_label}
                                    </Badge>
                                    <span className="font-semibold tabular-nums">
                                        {formatMoney(
                                            sub.unit_price.amount,
                                            sub.unit_price.currency,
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
