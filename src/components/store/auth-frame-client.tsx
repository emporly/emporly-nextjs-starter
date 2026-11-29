'use client';

import type { Customer } from '@emporly/emporly-js';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createBrowserAccountFrame } from '@/lib/frame-bridge';
import { useStore } from './store-context';

export function AuthFrameClient({
    mode,
    redirectTo = '/account',
}: {
    mode: 'login' | 'register';
    redirectTo?: string;
}) {
    const router = useRouter();
    const { publicEnv, setCustomer, refreshCart } = useStore();
    const mountRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
        'loading',
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!mountRef.current || !publicEnv || !publicEnv.token) {
            setStatus('error');
            setErrorMessage(
                'NEXT_PUBLIC_EMPORLY_TOKEN is required for the sign-in frame.',
            );
            return;
        }

        const isDark = document.documentElement.classList.contains('dark');
        const account = createBrowserAccountFrame(publicEnv);

        const mounted = account.mount(mountRef.current, {
            mode,
            appearance: { theme: isDark ? 'dark' : 'light' },
            onReady: () => setStatus('ready'),
            onError: (err) => {
                setStatus('error');
                setErrorMessage(err.message);
            },
            onSignedIn: async (payload) => {
                const res = await fetch('/api/auth/session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                if (res.ok) {
                    const data = (await res.json()) as {
                        customer: Customer | null;
                    };
                    setCustomer(data.customer);
                    await refreshCart();
                    router.push(redirectTo);
                    router.refresh();
                } else {
                    setStatus('error');
                    setErrorMessage('Could not persist sign-in session.');
                }
            },
        });

        return () => mounted.unmount();
    }, [mode, publicEnv, redirectTo, refreshCart, router, setCustomer]);

    return (
        <div className="space-y-4">
            {status === 'loading' && (
                <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                    {mode === 'register'
                        ? 'Loading the sign-up form...'
                        : 'Loading the sign-in form...'}
                </div>
            )}
            {status === 'error' && errorMessage && (
                <div className="rounded-xl border border-destructive/40 bg-card p-5 text-sm text-destructive">
                    {errorMessage}
                </div>
            )}
            <div
                ref={mountRef}
                className="min-h-[380px] overflow-hidden rounded-xl border border-border bg-card"
            />
        </div>
    );
}
