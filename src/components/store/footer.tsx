'use client';

import type { MenuItem, Store } from '@emporly/emporly-js';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resolveMenuHref } from './menu-link';

export function StoreFooter({
    store,
    menu,
}: {
    store: Store | null;
    menu: MenuItem[];
}) {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>(
        'idle',
    );
    const [message, setMessage] = useState<string | null>(null);

    async function subscribe(e: React.FormEvent) {
        e.preventDefault();
        setStatus('saving');
        setMessage(null);

        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = (await res.json()) as {
                message?: string;
                subscribed?: boolean;
            };

            if (!res.ok) {
                setStatus('error');
                setMessage(data.message ?? 'Could not subscribe.');
                return;
            }

            setStatus('done');
            setEmail('');
            setMessage(data.message ?? 'Subscribed cleanly.');
        } catch {
            setStatus('error');
            setMessage('Network error subscribing.');
        }
    }

    return (
        <footer className="mt-16 border-t border-border bg-card">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">
                        {store?.name ?? 'Emporly Store'}
                    </h2>
                    {store?.tagline && (
                        <p className="text-sm text-muted-foreground">
                            {store.tagline}
                        </p>
                    )}
                    {store?.contact?.email && (
                        <p className="text-xs text-muted-foreground">
                            {store.contact.email}
                        </p>
                    )}
                    {store?.contact?.phone && (
                        <p className="text-xs text-muted-foreground">
                            {store.contact.phone}
                        </p>
                    )}
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Explore
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li>
                            <Link href="/shop" className="hover:underline">
                                All products
                            </Link>
                        </li>
                        <li>
                            <Link href="/services" className="hover:underline">
                                Services
                            </Link>
                        </li>
                        <li>
                            <Link href="/blog" className="hover:underline">
                                Blog
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/orders/lookup"
                                className="hover:underline"
                            >
                                Order lookup
                            </Link>
                        </li>
                        {menu.map((item) => (
                            <li
                                key={`${item.label}-${item.handle ?? item.url}`}
                            >
                                <Link
                                    href={resolveMenuHref(item)}
                                    className="hover:underline"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Policies
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm">
                        {(store?.policies ?? []).map((policy) => (
                            <li key={policy.type}>
                                <Link
                                    href={`/policies/${policy.type}`}
                                    className="hover:underline"
                                >
                                    {policy.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Newsletter
                    </h3>
                    <p className="mt-3 text-xs text-muted-foreground">
                        {store?.newsletter?.consent_text ??
                            'Sign up for new drops and updates.'}
                    </p>
                    <form onSubmit={subscribe} className="mt-3 flex gap-2">
                        <Input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            aria-label="Email address"
                        />
                        <Button
                            type="submit"
                            size="sm"
                            disabled={status === 'saving'}
                        >
                            Join
                        </Button>
                    </form>
                    {message && (
                        <p
                            className={`mt-2 text-xs ${status === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}
                        >
                            {message}
                        </p>
                    )}
                </div>
            </div>
        </footer>
    );
}
