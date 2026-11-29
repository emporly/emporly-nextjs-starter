import type { Subscription } from '@emporly/emporly-js';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';
import { formatMoney } from '@/lib/money';

type BadgeVariant =
    'success' | 'info' | 'warning' | 'destructive' | 'outline' | 'secondary';

const STATUS_VARIANT: Record<Subscription['status'], BadgeVariant> = {
    incomplete: 'outline',
    trialing: 'info',
    active: 'success',
    past_due: 'destructive',
    paused: 'warning',
    cancelled: 'outline',
    expired: 'outline',
};

export function SubscriptionStatusBadge({
    subscription,
}: {
    subscription: Subscription;
}) {
    const cancelling =
        subscription.cancel_at_period_end && subscription.has_access;

    return (
        <Badge
            variant={
                cancelling ? 'warning' : STATUS_VARIANT[subscription.status]
            }
        >
            {subscription.status_label}
        </Badge>
    );
}

export function subscriptionNextLine(
    subscription: Subscription,
    locale: string,
): string {
    if (
        subscription.status === 'cancelled' ||
        subscription.status === 'expired'
    ) {
        return subscription.ended_at
            ? `Ended ${formatDate(subscription.ended_at, locale)}`
            : 'Ended';
    }

    if (
        subscription.status === 'past_due' ||
        subscription.status === 'incomplete'
    ) {
        return 'A payment is due';
    }

    if (subscription.status === 'paused') {
        return subscription.pause_reason_label
            ? `Paused: ${subscription.pause_reason_label}`
            : 'Paused';
    }

    if (subscription.cancel_at_period_end) {
        const endsAt =
            subscription.status === 'trialing'
                ? subscription.trial_ends_at
                : subscription.current_period_end;

        return endsAt
            ? `Ends ${formatDate(endsAt, locale)}`
            : 'Ends with this period';
    }

    if (subscription.next_charge) {
        return `Next charge ${formatMoney(subscription.next_charge.amount.amount, subscription.next_charge.amount.currency, locale)} on ${formatDate(subscription.next_charge.at, locale)}`;
    }

    return subscription.status_label;
}
