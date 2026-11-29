import type {
    OrderConfirmation,
    OrderRefund,
    OrderTracking,
    ShippingAddress,
} from '@emporly/emporly-js';
import { MapPin, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatDateTime, paymentLabel } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

export function shippingAddressLines(address: ShippingAddress): string[] {
    const town = [address.city, address.state, address.postcode]
        .filter(Boolean)
        .join(', ');

    return [
        address.name,
        address.line1,
        address.line2,
        town,
        address.country,
    ].filter((line): line is string => Boolean(line));
}

export function deliveryEstimate(
    minDays: number | null,
    maxDays: number | null,
): string | null {
    const unit = (days: number) =>
        days === 1 ? 'business day' : 'business days';

    if (minDays !== null && maxDays !== null && minDays !== maxDays) {
        return `${minDays} to ${maxDays} ${unit(maxDays)}`;
    }

    const days = maxDays ?? minDays;

    return days === null ? null : `${days} ${unit(days)}`;
}

export function PaymentBadge({
    method,
    status,
}: {
    method: OrderConfirmation['payment_method'];
    status: NonNullable<OrderConfirmation['payment_status']>;
}) {
    const { label, tone } = paymentLabel(method, status);

    return <Badge variant={tone}>{label}</Badge>;
}

export function TrackingStatusLine({
    tracking,
    locale,
    className,
}: {
    tracking: OrderTracking;
    locale: string;
    className?: string;
}) {
    if (!tracking.status_label) {
        return null;
    }

    const event = tracking.latest_event;
    const details = event
        ? [
              event.description !== tracking.status_label
                  ? event.description
                  : null,
              event.location,
              event.occurred_at
                  ? formatDateTime(event.occurred_at, locale)
                  : null,
          ].filter(Boolean)
        : [];

    return (
        <p className={className ?? 'flex items-start gap-2 text-sm'}>
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0">
                <span className="font-medium">{tracking.status_label}</span>
                {details.length > 0 ? (
                    <span className="text-muted-foreground">
                        : {details.join(', ')}
                    </span>
                ) : null}
            </span>
        </p>
    );
}

function refundText(refund: OrderRefund, locale: string): string {
    const amount = formatMoney(
        refund.amount.amount,
        refund.amount.currency,
        locale,
    );
    const to = refund.refund_to ? ` to ${refund.refund_to}` : '';

    switch (refund.status) {
        case 'succeeded':
            return `Refunded ${amount}${to}${refund.refunded_at ? ` on ${formatDate(refund.refunded_at, locale)}` : ''}`;
        case 'pending_approval':
            return `Your refund of ${amount} is being reviewed`;
        case 'pending':
            return `Refund of ${amount} on its way${to}`;
        case 'manual':
            return `The store will refund this payment of ${amount}`;
        case 'failed':
            return `We are sorting out your refund of ${amount}`;
        case 'not_needed':
            return `No refund needed for ${amount}`;
    }
}

export function RefundLines({
    refunds,
    locale,
    className,
}: {
    refunds: OrderRefund[];
    locale: string;
    className?: string;
}) {
    if (refunds.length === 0) {
        return null;
    }

    return (
        <ul className={cn('space-y-1', className)}>
            {refunds.map((refund) => (
                <li key={refund.id} className="flex items-center gap-2">
                    <RotateCcw className="size-3.5 shrink-0 text-muted-foreground" />
                    <span>{refundText(refund, locale)}</span>
                </li>
            ))}
        </ul>
    );
}
