import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubscriptionControls } from '@/components/store/subscription-controls';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatMoney } from '@/lib/money';

export const dynamic = 'force-dynamic';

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

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/account/subscriptions"
                    className="text-xs text-muted-foreground hover:underline"
                >
                    Back to subscriptions
                </Link>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {subscription.service_name} · {subscription.plan_name}
                    </h1>
                    <Badge variant="secondary">
                        {subscription.status_label}
                    </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                    {subscription.number} · {subscription.interval_label}
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Billing & actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-6 text-sm">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Plan price
                            </p>
                            <p className="font-semibold tabular-nums">
                                {formatMoney(
                                    subscription.unit_price.amount,
                                    subscription.unit_price.currency,
                                    ctx.locale,
                                )}
                            </p>
                        </div>
                        {subscription.next_billing_at && (
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Next billing
                                </p>
                                <p className="font-medium">
                                    {subscription.next_billing_at.slice(0, 10)}
                                </p>
                            </div>
                        )}
                    </div>

                    <SubscriptionControls subscription={subscription} />
                </CardContent>
            </Card>
        </div>
    );
}
