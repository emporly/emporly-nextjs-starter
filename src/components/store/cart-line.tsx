'use client';

import type { Cart, CartLine as CartLineModel } from '@emporly/emporly-js';
import { Minus, Package, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { readApiError, useStore } from './store-context';

const CART_EXPIRED = 'Your cart has expired. Add the items again to continue.';

function useCartLine(line: CartLineModel) {
    const { setCart } = useStore();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function send(init: RequestInit) {
        setBusy(true);
        setError(null);

        try {
            const res = await fetch(
                `/api/cart/lines/${encodeURIComponent(line.key)}`,
                init,
            );

            if (res.ok) {
                setCart(((await res.json()) as { cart: Cart }).cart);

                return;
            }

            setError(
                res.status === 404
                    ? CART_EXPIRED
                    : await readApiError(res, 'Could not update your cart.'),
            );
        } catch {
            setError('Could not reach the store. Try again.');
        } finally {
            setBusy(false);
        }
    }

    return {
        busy,
        error,
        setQuantity: (quantity: number) =>
            send({
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity }),
            }),
        remove: () => send({ method: 'DELETE' }),
    };
}

function QuantityStepper({
    line,
    busy,
    onChange,
}: {
    line: CartLineModel;
    busy: boolean;
    onChange: (quantity: number) => void;
}) {
    return (
        <div className="inline-flex h-8 items-center rounded-md border bg-background">
            <button
                type="button"
                disabled={busy || line.quantity <= 1}
                onClick={() => onChange(line.quantity - 1)}
                className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                aria-label={`Decrease quantity of ${line.product.name}`}
            >
                <Minus className="size-3.5" />
            </button>
            <span
                className="w-8 text-center text-sm tabular-nums"
                aria-live="polite"
            >
                {line.quantity}
            </span>
            <button
                type="button"
                disabled={busy}
                onClick={() => onChange(line.quantity + 1)}
                className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                aria-label={`Increase quantity of ${line.product.name}`}
            >
                <Plus className="size-3.5" />
            </button>
        </div>
    );
}

export function CartLine({
    line,
    currency,
    compact = false,
    onNavigate,
}: {
    line: CartLineModel;
    currency: string | null;
    compact?: boolean;
    onNavigate?: () => void;
}) {
    const { locale } = useStore();
    const { busy, error, setQuantity, remove } = useCartLine(line);
    const href = `/products/${line.product.slug}`;
    const money = (amount: string) =>
        currency ? formatMoney(amount, currency, locale) : amount;
    const imageSize = compact ? 80 : 96;

    return (
        <li className={cn('flex gap-3', compact ? 'py-4' : 'p-4 sm:gap-4')}>
            <Link
                href={href}
                onClick={onNavigate}
                className={cn(
                    'flex shrink-0 items-center justify-center overflow-hidden bg-muted text-muted-foreground',
                    compact
                        ? 'size-20 rounded-xl border'
                        : 'size-20 rounded-lg sm:size-24',
                )}
                tabIndex={-1}
                aria-hidden
            >
                {line.product.image ? (
                    <Image
                        src={line.product.image}
                        alt=""
                        width={imageSize}
                        height={imageSize}
                        sizes={`${imageSize}px`}
                        loading="lazy"
                        className="size-full object-cover"
                    />
                ) : (
                    <Package className="size-6" />
                )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <Link
                            href={href}
                            onClick={onNavigate}
                            className={cn(
                                'line-clamp-2 font-medium break-words hover:underline',
                                compact && 'text-sm',
                            )}
                        >
                            {line.product.name}
                        </Link>
                        {line.variant && (
                            <p className="text-xs text-muted-foreground">
                                {line.variant.label}
                            </p>
                        )}
                        {line.quantity > 1 && (
                            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                                {money(line.unit_price)} each
                            </p>
                        )}
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {money(line.line_total)}
                    </span>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                    <QuantityStepper
                        line={line}
                        busy={busy}
                        onChange={setQuantity}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-foreground"
                        disabled={busy}
                        onClick={remove}
                        aria-label={`Remove ${line.product.name}`}
                    >
                        <Trash2 className="size-4" />
                        {!compact && (
                            <span className="hidden sm:inline">Remove</span>
                        )}
                    </Button>
                </div>
                {error && (
                    <p role="alert" className="text-xs text-destructive">
                        {error}
                    </p>
                )}
            </div>
        </li>
    );
}
