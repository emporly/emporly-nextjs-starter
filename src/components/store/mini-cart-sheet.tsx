'use client';

import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/money';
import { useStore } from './store-context';

export function MiniCartSheet() {
    const { cart, setCart, locale, miniCartOpen, setMiniCartOpen } = useStore();
    const [busyKey, setBusyKey] = useState<string | null>(null);

    if (!miniCartOpen) {
        return null;
    }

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

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
            <div
                className="flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl"
                role="dialog"
                aria-label="Shopping cart"
            >
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <div className="flex items-center gap-2 font-semibold">
                        <ShoppingCart className="size-4" />
                        <span>Your Cart ({cart?.count ?? 0})</span>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setMiniCartOpen(false)}
                        aria-label="Close cart"
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {!cart || cart.lines.length === 0 ? (
                        <div className="flex flex-col items-center py-12 text-center">
                            <ShoppingCart className="size-10 text-muted-foreground opacity-40" />
                            <p className="mt-3 text-sm text-muted-foreground">
                                Your cart is empty.
                            </p>
                            <Link
                                href="/shop"
                                onClick={() => setMiniCartOpen(false)}
                                className="mt-4 inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground"
                            >
                                Browse products
                            </Link>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {cart.lines.map((line) => (
                                <li
                                    key={line.key}
                                    className="flex gap-3 border-b border-border pb-4 last:border-b-0"
                                >
                                    {line.product.image ? (
                                        <img
                                            src={line.product.image}
                                            alt={line.product.name}
                                            className="size-16 shrink-0 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="size-16 shrink-0 rounded-lg bg-muted" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/products/${line.product.slug}`}
                                            onClick={() =>
                                                setMiniCartOpen(false)
                                            }
                                            className="line-clamp-1 text-sm font-medium hover:underline"
                                        >
                                            {line.product.name}
                                        </Link>
                                        {line.variant && (
                                            <p className="text-xs text-muted-foreground">
                                                {line.variant.label}
                                            </p>
                                        )}
                                        <div className="mt-2 flex items-center justify-between">
                                            <div className="inline-flex items-center rounded-lg border border-border">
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
                                                    className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-40"
                                                    aria-label="Decrease quantity"
                                                >
                                                    <Minus className="size-3" />
                                                </button>
                                                <span className="px-2 text-xs tabular-nums">
                                                    {line.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={
                                                        busyKey === line.key
                                                    }
                                                    onClick={() =>
                                                        updateQty(
                                                            line.key,
                                                            line.quantity + 1,
                                                        )
                                                    }
                                                    className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-40"
                                                    aria-label="Increase quantity"
                                                >
                                                    <Plus className="size-3" />
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium tabular-nums">
                                                    {cart.currency
                                                        ? formatMoney(
                                                              line.line_total,
                                                              cart.currency,
                                                              locale,
                                                          )
                                                        : line.line_total}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={
                                                        busyKey === line.key
                                                    }
                                                    onClick={() =>
                                                        removeLine(line.key)
                                                    }
                                                    className="text-muted-foreground hover:text-destructive"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {cart && cart.lines.length > 0 && (
                    <div className="space-y-3 border-t border-border p-5">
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
                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                href="/cart"
                                onClick={() => setMiniCartOpen(false)}
                                className="inline-flex h-10 items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium hover:bg-accent"
                            >
                                View Cart
                            </Link>
                            <Link
                                href="/checkout"
                                onClick={() => setMiniCartOpen(false)}
                                className="inline-flex h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground hover:opacity-90"
                            >
                                Checkout
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
