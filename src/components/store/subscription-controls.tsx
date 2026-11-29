'use client';

import type { SubscriptionDetail } from '@emporly/emporly-js';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ActionFrameButton } from './action-frame-button';

export function SubscriptionControls({
    subscription,
}: {
    subscription: SubscriptionDetail;
}) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    async function run(action: 'pause' | 'skip' | 'cancel') {
        setBusy(true);

        try {
            const res = await fetch('/api/me/subscriptions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action,
                    subscription: subscription.id,
                }),
            });

            if (res.ok) {
                router.refresh();
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="flex flex-wrap gap-2">
            {subscription.can_pause && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => run('pause')}
                >
                    Pause
                </Button>
            )}
            {subscription.can_skip && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => run('skip')}
                >
                    Skip next billing
                </Button>
            )}
            {subscription.can_resume && (
                <ActionFrameButton
                    label="Resume"
                    variant="default"
                    action={{
                        type: 'subscription.resume',
                        subscription_id: subscription.id,
                    }}
                />
            )}
            {subscription.can_reactivate && (
                <ActionFrameButton
                    label="Reactivate"
                    variant="default"
                    action={{
                        type: 'subscription.reactivate',
                        subscription_id: subscription.id,
                    }}
                />
            )}
            <ActionFrameButton
                label="Update payment card"
                variant="outline"
                action={{
                    type: 'subscription.update_card',
                    subscription_id: subscription.id,
                }}
            />
            {subscription.can_cancel && (
                <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => run('cancel')}
                >
                    Cancel subscription
                </Button>
            )}
        </div>
    );
}
