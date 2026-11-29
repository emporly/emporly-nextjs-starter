'use client';

import type { CartEstimate, GeoCountry } from '@emporly/emporly-js';
import { Banknote, ShieldCheck, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { CartLine } from './cart-line';
import { Container } from './container';
import { readApiError, useStore } from './store-context';

function useInView(id: string, enabled: boolean): boolean {
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const target = enabled ? document.getElementById(id) : null;

        if (!target) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) =>
            setInView(entry.isIntersecting),
        );
        observer.observe(target);

        return () => observer.disconnect();
    }, [id, enabled]);

    return inView;
}

export function CartPageClient({
    countries,
    defaultCountry,
    defaultPostalCode,
    defaultCity,
}: {
    countries: GeoCountry[];
    defaultCountry: string;
    defaultPostalCode: string;
    defaultCity: string;
}) {
    const { cart, locale, store } = useStore();
    const lines = cart?.lines ?? [];
    const currency = cart?.currency ?? null;
    const summaryInView = useInView('cart-summary', lines.length > 0);
    const money = (amount: string, code: string | null = currency) =>
        code ? formatMoney(amount, code, locale) : amount;

    return (
        <Container className="py-6 pb-28 sm:py-8 lg:pb-12">
            <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                Your cart
                {lines.length > 0 && (
                    <span className="ml-2 text-base font-normal text-muted-foreground">
                        ({cart?.count === 1 ? '1 item' : `${cart?.count} items`}
                        )
                    </span>
                )}
            </h1>

            {!cart || lines.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center">
                    <div className="flex size-24 items-center justify-center rounded-full bg-brand-soft text-primary">
                        <ShoppingCart className="size-10" />
                    </div>
                    <h2 className="mt-6 font-heading text-xl font-semibold">
                        Your cart is empty
                    </h2>
                    <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                        Products you add to your cart show up here.
                    </p>
                    <Button asChild size="lg" className="mt-6">
                        <Link href="/shop">Start shopping</Link>
                    </Button>
                </div>
            ) : (
                <>
                    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
                        <section className="min-w-0 overflow-hidden rounded-xl border bg-card">
                            <ul className="divide-y">
                                {lines.map((line) => (
                                    <CartLine
                                        key={line.key}
                                        line={line}
                                        currency={currency}
                                    />
                                ))}
                            </ul>
                        </section>

                        <div className="min-w-0 space-y-6 lg:sticky lg:top-24">
                            <section
                                id="cart-summary"
                                aria-labelledby="cart-summary-heading"
                                className="rounded-xl border bg-card p-5"
                            >
                                <h2
                                    id="cart-summary-heading"
                                    className="font-heading text-lg font-semibold"
                                >
                                    Order summary
                                </h2>
                                <dl className="mt-4 space-y-3 text-sm">
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            Subtotal
                                        </dt>
                                        <dd className="font-medium tabular-nums">
                                            {money(cart.subtotal)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            Shipping
                                        </dt>
                                        <dd className="text-right text-muted-foreground">
                                            Calculated at checkout
                                        </dd>
                                    </div>
                                </dl>
                                <p className="mt-3 text-xs text-muted-foreground">
                                    Coupons can be applied at checkout.
                                </p>
                                <div className="mt-4 flex items-baseline justify-between gap-4 border-t pt-4">
                                    <span className="font-semibold">Total</span>
                                    <span className="text-xl font-semibold tabular-nums">
                                        {money(cart.subtotal)}
                                    </span>
                                </div>
                                <Button
                                    asChild
                                    size="lg"
                                    className="mt-5 w-full"
                                >
                                    <Link href="/checkout">
                                        Proceed to checkout
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="link"
                                    className="mt-1 w-full"
                                >
                                    <Link href="/shop">Continue shopping</Link>
                                </Button>
                                <ul className="mt-3 space-y-2 border-t pt-4 text-xs text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="size-4 text-primary" />
                                        Secure checkout
                                    </li>
                                    {store?.cod_available && (
                                        <li className="flex items-center gap-2">
                                            <Banknote className="size-4 text-primary" />
                                            Cash on delivery available
                                        </li>
                                    )}
                                </ul>
                            </section>

                            <EstimateCard
                                countries={countries}
                                defaultCountry={defaultCountry}
                                defaultPostalCode={defaultPostalCode}
                                defaultCity={defaultCity}
                                money={money}
                            />
                        </div>
                    </div>

                    <div
                        className={cn(
                            'fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden [body[data-scroll-locked]_&]:hidden',
                            'motion-safe:transition-transform motion-safe:duration-200',
                            summaryInView &&
                                'pointer-events-none translate-y-full',
                        )}
                        aria-hidden={summaryInView}
                    >
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Subtotal
                            </p>
                            <p className="font-semibold tabular-nums">
                                {money(cart.subtotal)}
                            </p>
                        </div>
                        <Button asChild size="lg">
                            <Link
                                href="/checkout"
                                tabIndex={summaryInView ? -1 : undefined}
                            >
                                Checkout
                            </Link>
                        </Button>
                    </div>
                </>
            )}
        </Container>
    );
}

function EstimateCard({
    countries,
    defaultCountry,
    defaultPostalCode,
    defaultCity,
    money,
}: {
    countries: GeoCountry[];
    defaultCountry: string;
    defaultPostalCode: string;
    defaultCity: string;
    money: (amount: string, currency?: string | null) => string;
}) {
    const [countryCode, setCountryCode] = useState(
        countries.some((country) => country.code === defaultCountry)
            ? defaultCountry
            : '',
    );
    const [postalCode, setPostalCode] = useState(defaultPostalCode);
    const [city, setCity] = useState(defaultCity);
    const [state, setState] = useState('');
    const [coupon, setCoupon] = useState('');
    const [estimate, setEstimate] = useState<CartEstimate | null>(null);
    const [estimating, setEstimating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function lookupPostal() {
        if (!countryCode || !postalCode.trim()) {
            return;
        }

        const res = await fetch(
            `/api/geo?action=postal&country=${encodeURIComponent(countryCode)}&postal_code=${encodeURIComponent(postalCode.trim())}`,
        ).catch(() => null);

        if (res?.ok) {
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

    async function runEstimate(event: FormEvent) {
        event.preventDefault();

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

            if (!res.ok) {
                setError(
                    await readApiError(res, 'Could not estimate shipping.'),
                );

                return;
            }

            setEstimate(
                ((await res.json()) as { estimate?: CartEstimate }).estimate ??
                    null,
            );
        } catch {
            setError('Could not reach the store. Try again.');
        } finally {
            setEstimating(false);
        }
    }

    return (
        <section
            aria-labelledby="estimate-heading"
            className="rounded-xl border bg-card p-5"
        >
            <h2
                id="estimate-heading"
                className="font-heading text-lg font-semibold"
            >
                Estimate shipping
            </h2>
            <form onSubmit={runEstimate} className="mt-4 space-y-3">
                <div className="space-y-1.5">
                    <Label htmlFor="estimate-country">Country</Label>
                    <Select value={countryCode} onValueChange={setCountryCode}>
                        <SelectTrigger id="estimate-country" className="w-full">
                            <SelectValue placeholder="Choose a country" />
                        </SelectTrigger>
                        <SelectContent>
                            {countries.map((country) => (
                                <SelectItem
                                    key={country.code}
                                    value={country.code}
                                >
                                    {country.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <div className="min-w-0 space-y-1.5">
                        <Label htmlFor="estimate-postal">Postal code</Label>
                        <Input
                            id="estimate-postal"
                            value={postalCode}
                            onChange={(event) =>
                                setPostalCode(event.target.value)
                            }
                            onBlur={lookupPostal}
                        />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                        <Label htmlFor="estimate-city">City</Label>
                        <Input
                            id="estimate-city"
                            value={city}
                            onChange={(event) => setCity(event.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="estimate-coupon">Coupon code</Label>
                    <Input
                        id="estimate-coupon"
                        value={coupon}
                        onChange={(event) => setCoupon(event.target.value)}
                        placeholder="Optional"
                    />
                </div>

                <Button
                    type="submit"
                    variant="secondary"
                    className="w-full"
                    disabled={estimating || !countryCode}
                >
                    {estimating ? 'Calculating...' : 'Estimate'}
                </Button>

                {error && (
                    <p role="alert" className="text-xs text-destructive">
                        {error}
                    </p>
                )}
            </form>

            {estimate && (
                <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">
                            Shipping to {estimate.country.name}
                        </dt>
                        <dd className="tabular-nums">
                            {money(estimate.totals.shipping, estimate.currency)}
                        </dd>
                    </div>
                    {Number(estimate.totals.discount) > 0 && (
                        <div className="flex justify-between gap-4 text-sale">
                            <dt>Discount</dt>
                            <dd className="tabular-nums">
                                -
                                {money(
                                    estimate.totals.discount,
                                    estimate.currency,
                                )}
                            </dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Tax</dt>
                        <dd className="tabular-nums">
                            {money(estimate.totals.tax, estimate.currency)}
                        </dd>
                    </div>
                    {Number(estimate.totals.duties) > 0 && (
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">Duties</dt>
                            <dd className="tabular-nums">
                                {money(
                                    estimate.totals.duties,
                                    estimate.currency,
                                )}
                            </dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-4 border-t pt-2 font-semibold">
                        <dt>Estimated total</dt>
                        <dd className="tabular-nums">
                            {money(estimate.totals.total, estimate.currency)}
                        </dd>
                    </div>
                    {estimate.coupons
                        .filter((entry) => !entry.valid)
                        .map((entry) => (
                            <p
                                key={entry.code}
                                className="text-xs text-destructive"
                            >
                                Coupon {entry.code} does not apply to this cart.
                            </p>
                        ))}
                </dl>
            )}
        </section>
    );
}
