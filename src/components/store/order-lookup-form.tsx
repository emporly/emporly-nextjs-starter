'use client';

import { Loader2, MailCheck, PackageSearch, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { readApiError, useStore } from './store-context';

export function OrderLookupForm() {
    const { customer } = useStore();
    const [number, setNumber] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState<string | null>(null);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setLoading(true);
        setError(null);

        const res = await fetch('/api/orders/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                number: number.trim(),
                email: email.trim(),
            }),
        });
        setLoading(false);

        if (!res.ok) {
            setError(
                await readApiError(
                    res,
                    'We could not find an order with those details.',
                ),
            );

            return;
        }

        const data = (await res.json()) as { message: string };
        setSent(data.message);
    }

    return (
        <div className="mx-auto max-w-md space-y-4">
            <Card>
                <CardHeader className="items-center text-center">
                    <span className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
                        {sent ? (
                            <MailCheck className="size-6" />
                        ) : (
                            <PackageSearch className="size-6" />
                        )}
                    </span>
                    <CardTitle className="font-heading text-2xl">
                        <h1>
                            {sent ? 'Check your inbox' : 'Track your order'}
                        </h1>
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                        {sent ??
                            'Enter your order number and the email you used at checkout.'}
                    </p>
                </CardHeader>
                {!sent && (
                    <CardContent>
                        <form onSubmit={submit} className="space-y-4">
                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                                >
                                    {error}
                                </p>
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="order-number">
                                    Order number
                                </Label>
                                <Input
                                    id="order-number"
                                    required
                                    autoFocus
                                    value={number}
                                    onChange={(event) =>
                                        setNumber(event.target.value)
                                    }
                                    placeholder="ORD-000123"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="order-email">Email</Label>
                                <Input
                                    id="order-email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                />
                            </div>
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                disabled={loading}
                            >
                                {loading && (
                                    <Loader2 className="animate-spin" />
                                )}
                                Find my order
                            </Button>
                        </form>
                    </CardContent>
                )}
            </Card>

            <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
                <UserRound className="size-5 shrink-0 text-muted-foreground" />
                {customer ? (
                    <p>
                        <Link
                            href="/account/orders"
                            className="font-medium text-primary hover:underline"
                        >
                            View all your orders
                        </Link>
                    </p>
                ) : (
                    <p>
                        Have an account?{' '}
                        <Link
                            href="/login?redirect=/account/orders"
                            className="font-medium text-primary hover:underline"
                        >
                            Log in to see all your orders
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
}
