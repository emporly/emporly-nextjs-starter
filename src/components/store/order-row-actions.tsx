'use client';

import type { OrderSummaryOrder } from '@emporly/emporly-js';
import { ChevronRight, RotateCcw, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatDate, REQUEST_STATUS_TEXT } from '@/lib/format';
import { ActionFrameButton } from './action-frame-button';
import { OrderRequestDialog } from './order-request-dialog';
import { useStore } from './store-context';

export function OrderRowActions({
    order,
    detailsHref,
}: {
    order: OrderSummaryOrder;
    detailsHref: string;
}) {
    const [requestType, setRequestType] = useState<'return' | 'cancel' | null>(
        null,
    );

    return (
        <div className="flex flex-wrap gap-2 self-start sm:flex-col sm:items-stretch sm:self-center">
            <Button variant="outline" size="sm" asChild>
                <Link href={detailsHref}>
                    View details <ChevronRight />
                </Link>
            </Button>
            {order.can_request_return && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRequestType('return')}
                >
                    <RotateCcw /> Request a return
                </Button>
            )}
            {order.can_request_cancel && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRequestType('cancel')}
                >
                    <XCircle /> Request cancellation
                </Button>
            )}
            {requestType && (
                <OrderRequestDialog
                    key={requestType}
                    type={requestType}
                    open
                    onOpenChange={(open) => !open && setRequestType(null)}
                    orderNumber={order.order_number}
                    storeName={order.vendor_name || order.store_name}
                    returnDeadline={order.return_deadline}
                />
            )}
        </div>
    );
}

export function RequestLines({ order }: { order: OrderSummaryOrder }) {
    const { locale } = useStore();

    if (order.requests.length === 0) {
        return null;
    }

    return (
        <ul className="space-y-1 text-xs">
            {order.requests.map((request) => (
                <li key={request.id} className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5">
                        <span className="font-medium">
                            {request.type === 'return'
                                ? 'Return request'
                                : 'Cancellation request'}
                        </span>
                        <span className="text-muted-foreground">
                            {REQUEST_STATUS_TEXT[request.status]}
                            {request.created_at &&
                                ` · sent ${formatDate(request.created_at, locale)}`}
                        </span>
                        {request.status === 'requested' && (
                            <ActionFrameButton
                                label="Withdraw request"
                                variant="ghost"
                                size="sm"
                                className="h-auto px-0 py-0 text-xs font-medium text-primary hover:bg-transparent hover:underline"
                                action={{
                                    type: 'order.withdraw_request',
                                    order_number: order.order_number,
                                    order_request_id: request.id,
                                }}
                            >
                                Withdraw
                            </ActionFrameButton>
                        )}
                    </div>
                    {request.status === 'declined' && request.decline_note && (
                        <p className="text-muted-foreground">
                            The store said: {request.decline_note}
                        </p>
                    )}
                </li>
            ))}
        </ul>
    );
}
