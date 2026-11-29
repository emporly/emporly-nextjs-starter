'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { formatMoney } from '@/lib/money';
import { CartLine } from './cart-line';
import { useStore } from './store-context';

export function MiniCartSheet() {
    const { cart, locale, miniCartOpen, setMiniCartOpen } = useStore();
    const lines = cart?.lines ?? [];
    const close = () => setMiniCartOpen(false);

    return (
        <Sheet open={miniCartOpen} onOpenChange={setMiniCartOpen}>
            <SheetContent className="w-full gap-0 sm:max-w-md">
                <SheetHeader className="border-b">
                    <SheetTitle className="font-heading text-lg">
                        Your cart
                        {lines.length > 0 && (
                            <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                (
                                {cart?.count === 1
                                    ? '1 item'
                                    : `${cart?.count} items`}
                                )
                            </span>
                        )}
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                        The items in your cart.
                    </SheetDescription>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-4">
                    {lines.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
                            <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-primary">
                                <ShoppingBag className="size-6" />
                            </span>
                            <p className="font-heading text-lg font-semibold">
                                Your cart is empty
                            </p>
                            <Button asChild onClick={close}>
                                <Link href="/shop">Start shopping</Link>
                            </Button>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {lines.map((line) => (
                                <CartLine
                                    key={line.key}
                                    line={line}
                                    currency={cart?.currency ?? null}
                                    compact
                                    onNavigate={close}
                                />
                            ))}
                        </ul>
                    )}
                </div>

                {cart && lines.length > 0 && (
                    <SheetFooter className="border-t bg-muted/30">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                Subtotal
                            </span>
                            <span className="text-base font-semibold tabular-nums">
                                {cart.currency
                                    ? formatMoney(
                                          cart.subtotal,
                                          cart.currency,
                                          locale,
                                      )
                                    : cart.subtotal}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Shipping and coupons are applied at checkout.
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <Button asChild variant="outline" onClick={close}>
                                <Link href="/cart">View cart</Link>
                            </Button>
                            <Button asChild onClick={close}>
                                <Link href="/checkout">Checkout</Link>
                            </Button>
                        </div>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    );
}
