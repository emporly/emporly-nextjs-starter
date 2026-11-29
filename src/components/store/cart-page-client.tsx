'use client';

import type { CartEstimate, GeoCountry } from '@emporly/emporly-js';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { formatMoney } from '@/lib/money';
import { useStore } from './store-context';

export function CartPageClient({ countries }: { countries: GeoCountry[] }) {
    const { cart, setCart, locale } = useStore();
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const [countryCode, setCountryCode] = useState(countries[0]?.code ?? '');
    const [postalCode, setPostalCode] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [coupon, setCoupon] = useState('');
    const [estimate, setEstimate] = useState<CartEstimate | null>(null);
    const [estimating, setEstimating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function updateQty(key: string, quantity: number) {
        setBusyKey(key);

        try {
            const res = await fetch(
                `/api/cart/lines/${encodeURIComponent(key)}`,
                {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ quantity }),
                },
            );

            if (res.ok) {
                const data = await res.json();
                setCart(data.cart);
            }
        } finally {
            setBusyKey(null);
        }
    }

    async function removeLine(key: string) {
        setBusyKey(key);

        try {
            const res = await fetch(
                `/api/cart/lines/${encodeURIComponent(key)}`,
                {
                    method: 'DELETE',
                },
            );

            if (res.ok) {
                const data = await res.json();
                setCart(data.cart);
            }
        } finally {
            setBusyKey(null);
        }
    }

    async function lookupPostal() {
        if (!countryCode || !postalCode.trim()) {
            return;
        }

        const res = await fetch(
            `/api/geo?action=postal&country=${encodeURIComponent(countryCode)}&postal_code=${encodeURIComponent(postalCode.trim())}`,
        );

        if (res.ok) {
            const data = (await res.json()) as {
                places?: Array<{ city: string | null; state: string | null }>;
            };
            const first = data.places?.[0];

            if (first?.city) {
                setCity(first.city);
            }

            if (first?.state) {
                setState(first.state);
            }
        }
    }

    async function runEstimate(e: React.FormEvent) {
        e.preventDefault();

        if (!countryCode) {
            return;
        }

        setEstimating(true);
        setError(null);

        try {
            const res = await fetch('/api/cart/estimate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    country_code: countryCode,
                    postal_code: postalCode.trim() || undefined,
                    city: city.trim() || undefined,
                    state: state.trim() || undefined,
                    coupon_codes: coupon.trim() ? [coupon.trim()] : undefined,
                }),
            });

            const data = (await res.json()) as {
                estimate?: CartEstimate;
                message?: string;
            };

            if (!res.ok) {
                setError(data.message ?? 'Could not estimate shipping.');
                return;
            }

            setEstimate(data.estimate ?? null);
        } finally {
            setEstimating(false);
        }
    }

    if (!cart || cart.lines.length === 0) {
        return (
            <div className="mx-auto flex max-w-xl flex-col items-center py-20 text-center">
                <div className="flex size-20 items-center justify-center rounded-full bg-brand-soft text-foreground">
                    <ShoppingCart className="size-9" />
                </div>
                <h1 className="mt-6 text-2xl font-semibold">
                    Your cart is empty
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Add products from the catalog to get started.
                </p>
                <Link
                    href="/shop"
                    className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand px-6 text-sm font-medium text-brand-foreground"
                >
                    Start shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <h1 className="mb-8 text-3xl font-semibold tracking-tight">
                Shopping Cart ({cart.count})
            </h1>

            <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
                <div className="space-y-4">
                    {cart.lines.map((line) => (
                        <Card key={line.key}>
                            <CardContent className="flex gap-4 p-4">
                                {line.product.image ? (
                                    <img
                                        src={line.product.image}
                                        alt={line.product.name}
                                        className="size-20 shrink-0 rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="size-20 shrink-0 rounded-lg bg-muted" />
                                )}

                                <div className="flex flex-1 flex-col justify-between gap-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <Link
                                                href={`/products/${line.product.slug}`}
                                                className="font-medium hover:underline"
                                            >
                                                {line.product.name}
                                            </Link>
                                            {line.variant && (
                                                <p className="text-xs text-muted-foreground">
                                                    {line.variant.label}
                                                </p>
                                            )}
                                        </div>
                                        <span className="font-semibold tabular-nums">
                                            {cart.currency
                                                ? formatMoney(
                                                      line.line_total,
                                                      cart.currency,
                                                      locale,
                                                  )
                                                : line.line_total}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="inline-flex items-center rounded-lg border border-input">
                                            <button
                                                type="button"
                                                disabled={
                                                    busyKey === line.key ||
                                                    line.quantity <= 1
                                                }
                                                onClick={() =>
                                                    updateQty(
                                                        line.key,
                                                        line.quantity - 1,
                                                    )
                                                }
                                                className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                                                aria-label="Decrease"
                                            >
                                                <Minus className="size-3.5" />
                                            </button>
                                            <span className="w-8 text-center text-sm tabular-nums">
                                                {line.quantity}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={busyKey === line.key}
                                                onClick={() =>
                                                    updateQty(
                                                        line.key,
                                                        line.quantity + 1,
                                                    )
                                                }
                                                className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                                                aria-label="Increase"
                                            >
                                                <Plus className="size-3.5" />
                                            </button>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            disabled={busyKey === line.key}
                                            onClick={() => removeLine(line.key)}
                                        >
                                            <Trash2 className="size-4" />
                                            <span>Remove</span>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span className="font-semibold tabular-nums">
                                    {cart.currency
                                        ? formatMoney(
                                              cart.subtotal,
                                              cart.currency,
                                              locale,
                                          )
                                        : cart.subtotal}
                                </span>
                            </div>

                            {estimate && (
                                <div className="space-y-2 border-t border-border pt-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Shipping
                                        </span>
                                        <span className="tabular-nums">
                                            {formatMoney(
                                                estimate.totals.shipping,
                                                estimate.currency,
                                                locale,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Tax
                                        </span>
                                        <span className="tabular-nums">
                                            {formatMoney(
                                                estimate.totals.tax,
                                                estimate.currency,
                                                locale,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-border pt-2 font-semibold">
                                        <span>Estimated total</span>
                                        <span className="tabular-nums">
                                            {formatMoney(
                                                estimate.totals.total,
                                                estimate.currency,
                                                locale,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <Link
                                href="/checkout"
                                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand px-6 text-sm font-medium text-brand-foreground hover:opacity-90"
                            >
                                Proceed to checkout
                            </Link>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping & coupon estimate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={runEstimate} className="space-y-3">
                                <div className="space-y-1">
                                    <Label htmlFor="est-country">Country</Label>
                                    <select
                                        id="est-country"
                                        value={countryCode}
                                        onChange={(e) =>
                                            setCountryCode(e.target.value)
                                        }
                                        className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                                    >
                                        {countries.map((c) => (
                                            <option key={c.code} value={c.code}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label htmlFor="est-postal">
                                            Postal code
                                        </Label>
                                        <Input
                                            id="est-postal"
                                            value={postalCode}
                                            onChange={(e) =>
                                                setPostalCode(e.target.value)
                                            }
                                            onBlur={lookupPostal}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="est-city">City</Label>
                                        <Input
                                            id="est-city"
                                            value={city}
                                            onChange={(e) =>
                                                setCity(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="est-coupon">
                                        Coupon code
                                    </Label>
                                    <Input
                                        id="est-coupon"
                                        value={coupon}
                                        onChange={(e) =>
                                            setCoupon(e.target.value)
                                        }
                                        placeholder="Optional"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    variant="secondary"
                                    className="w-full"
                                    disabled={estimating || !countryCode}
                                >
                                    {estimating
                                        ? 'Calculating...'
                                        : 'Estimate shipping'}
                                </Button>

                                {error && (
                                    <p className="text-xs text-destructive">
                                        {error}
                                    </p>
                                )}
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
