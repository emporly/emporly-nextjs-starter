import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckoutClient } from '@/components/store/checkout-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Checkout',
    robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
    const ctx = await createServerEmporly();
    const ref = await ctx.cart.current();
    const cart = ref ? await ctx.cart.get().catch(() => null) : null;

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Checkout
                </h1>
                <Link
                    href="/cart"
                    className="text-sm text-muted-foreground hover:underline"
                >
                    Back to cart
                </Link>
            </div>

            {!ref || !cart || cart.lines.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Your cart is empty. Add items before checking out.
                    </p>
                    <Link
                        href="/shop"
                        className="inline-flex h-10 items-center rounded-lg bg-brand px-5 text-sm font-medium text-brand-foreground"
                    >
                        Shop now
                    </Link>
                </div>
            ) : (
                <CheckoutClient cartId={ref.id} cartSecret={ref.secret} />
            )}
        </div>
    );
}
