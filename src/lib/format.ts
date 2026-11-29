import type {
    OrderConfirmation,
    OrderSummaryOrder,
    OrderSummaryRequest,
} from '@emporly/emporly-js';

type PaymentMethod = OrderConfirmation['payment_method'];
type PaymentStatus = OrderSummaryOrder['payment_status'];
type OrderStatus = OrderSummaryOrder['status'];

export type StatusTone = 'warning' | 'info' | 'success' | 'outline';
export type PaymentTone = 'success' | 'warning' | 'destructive' | 'outline';

// Server and browser both render UTC, so the same value never prints two different days.
const TIME_ZONE = 'UTC';

function toDate(value: string | null | undefined): Date | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
    value: string | null | undefined,
    locale: string,
): string {
    const date = toDate(value);

    return date
        ? new Intl.DateTimeFormat(locale, {
              dateStyle: 'medium',
              timeZone: TIME_ZONE,
          }).format(date)
        : '';
}

export function formatDateTime(
    value: string | null | undefined,
    locale: string,
): string {
    const date = toDate(value);

    return date
        ? new Intl.DateTimeFormat(locale, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              timeZone: TIME_ZONE,
              timeZoneName: 'short',
          }).format(date)
        : '';
}

export const ORDER_STATUS: Record<
    OrderStatus,
    { label: string; tone: StatusTone }
> = {
    pending: { label: 'Placed', tone: 'warning' },
    confirmed: { label: 'Confirmed', tone: 'info' },
    completed: { label: 'Completed', tone: 'success' },
    cancelled: { label: 'Cancelled', tone: 'outline' },
};

export const PAYMENT_METHODS: Record<
    PaymentMethod,
    { label: string; paidLabel: string; title: string }
> = {
    cod: {
        label: 'Cash on delivery',
        paidLabel: 'Paid on delivery',
        title: 'Cash on delivery',
    },
    stripe: { label: 'Card', paidLabel: 'Paid by card', title: 'Card' },
    paypal: {
        label: 'PayPal',
        paidLabel: 'Paid with PayPal',
        title: 'PayPal',
    },
    in_store: {
        label: 'Paid in store',
        paidLabel: 'Paid in store',
        title: 'In-store',
    },
};

export function paymentLabel(
    method: PaymentMethod,
    status: PaymentStatus,
): { label: string; tone: PaymentTone } {
    const { paidLabel, title } = PAYMENT_METHODS[method];

    switch (status) {
        case 'paid':
            return { label: paidLabel, tone: 'success' };
        case 'partially_refunded':
            return { label: 'Partly refunded', tone: 'outline' };
        case 'refunded':
            return { label: 'Refunded', tone: 'outline' };
        case 'failed':
            return { label: 'Payment failed', tone: 'destructive' };
        case 'unpaid':
            return {
                label:
                    method === 'cod'
                        ? 'Pay on delivery'
                        : `${title} payment processing`,
                tone: 'warning',
            };
    }
}

export const REQUEST_STATUS_TEXT: Record<
    OrderSummaryRequest['status'],
    string
> = {
    requested: 'waiting for the store',
    approved: 'approved',
    declined: 'declined',
    completed: 'approved',
    withdrawn: 'withdrawn',
};

export const REQUEST_REASONS: {
    value: OrderSummaryRequest['reason'];
    label: string;
}[] = [
    { value: 'damaged', label: 'Arrived damaged' },
    { value: 'wrong_item', label: 'Wrong item' },
    { value: 'not_as_described', label: 'Not as described' },
    { value: 'changed_mind', label: 'Changed my mind' },
    { value: 'other', label: 'Other' },
];
