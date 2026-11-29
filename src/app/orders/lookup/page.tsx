'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';

export default function OrderLookupPage() {
    const router = useRouter();
    const [number, setNumber] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/orders/lookup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    number: number.trim(),
                    email: email.trim(),
                }),
            });

            const data = (await res.json()) as {
                number?: string;
                confirmation_token?: string;
                message?: string;
            };

            if (!res.ok || !data.confirmation_token) {
                setError(
                    data.message ??
                        'We could not find an order matching those details.',
                );
                return;
            }

            router.push(
                `/orders/${encodeURIComponent(data.number ?? number.trim())}/confirmation?token=${encodeURIComponent(data.confirmation_token)}`,
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-md px-4 py-12">
            <Card>
                <CardHeader>
                    <CardTitle>Track an order</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="order-number">Order number</Label>
                            <Input
                                id="order-number"
                                required
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                placeholder="ORD-10042"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="order-email">Email address</Label>
                            <Input
                                id="order-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="shopper@example.com"
                            />
                        </div>
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? 'Searching...' : 'Find order'}
                        </Button>
                        {error && (
                            <p className="text-xs text-destructive">{error}</p>
                        )}
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
