'use client';

import type { Mounted } from '@emporly/emporly-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createBrowserCheckoutFrame } from '@/lib/frame-bridge';
import { useStore } from './store-context';

export function CheckoutClient({
    cartId,
    cartSecret,
}: {
    cartId: string;
    cartSecret?: string;
}) {
    const router = useRouter();
    const { publicEnv, setCart, customer } = useStore();
    const mountRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
        'loading',
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!mountRef.current || !publicEnv) {
            return;
        }

        let cancelled = false;
        let mounted: Mounted | null = null;

        const checkout = createBrowserCheckoutFrame(publicEnv, () =>
            setCart(null),
        );

        checkout
            .create({ cart_id: cartId, cart_secret: cartSecret ?? null })
            .then((session) => {
                if (cancelled || !mountRef.current) {
                    return;
                }

                const isDark =
                    document.documentElement.classList.contains('dark');

                mounted = session.mount(mountRef.current, {
                    appearance: { theme: isDark ? 'dark' : 'light' },
                    email: customer?.email,
                    onReady: () => setStatus('ready'),
                    onError: (err) => {
                        setStatus('error');
                        setErrorMessage(err.message);
                    },
                    onComplete: (result) => {
                        const firstOrder = result.orderNumbers?.[0];

                        if (firstOrder && result.confirmationToken) {
                            router.push(
                                `/orders/${encodeURIComponent(firstOrder)}/confirmation?token=${encodeURIComponent(result.confirmationToken)}`,
                            );
                        }
                    },
                });
            })
            .catch((err: unknown) => {
                if (cancelled) {
                    return;
                }

                setStatus('error');
                setErrorMessage(
                    err instanceof Error
                        ? err.message
                        : 'Could not start checkout.',
                );
            });

        return () => {
            cancelled = true;
            mounted?.unmount();
        };
    }, [cartId, cartSecret, publicEnv, customer?.email, router, setCart]);

    if (!publicEnv) {
        return (
            <p className="text-sm text-destructive">
                EMPORLY_API_BASE is required for embedded checkout.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {status === 'loading' && (
                <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                    Loading secure checkout...
                </div>
            )}

            {status === 'error' && (
                <div className="rounded-xl border border-destructive/40 bg-card p-6 space-y-3">
                    <p className="text-sm text-destructive">
                        {errorMessage ?? 'Checkout unavailable.'}
                    </p>
                    <Link href="/cart" className="text-sm underline">
                        Return to cart
                    </Link>
                </div>
            )}

            <div
                ref={mountRef}
                className="min-h-[480px] overflow-hidden rounded-xl border border-border bg-card"
            />
        </div>
    );
}
