import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthFrameClient } from '@/components/store/auth-frame-client';
import { createServerEmporly } from '@/lib/emporly-server';
import { localRedirectPath } from '@/lib/redirect';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Sign in',
    robots: { index: false, follow: false },
};

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ redirect?: string | string[] }>;
}) {
    const [query, ctx] = await Promise.all([
        searchParams,
        createServerEmporly(),
    ]);
    const nextUrl = localRedirectPath(query.redirect);

    if (await ctx.session.get()) {
        redirect(nextUrl);
    }

    return (
        <div className="mx-auto max-w-md space-y-6 px-4 py-12">
            <div className="space-y-1 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Sign in to your account
                </h1>
                <p className="text-sm text-muted-foreground">
                    Access your orders, addresses, subscriptions, and messages.
                </p>
            </div>

            <AuthFrameClient mode="login" redirectTo={nextUrl} />

            <p className="text-center text-sm text-muted-foreground">
                New customer?{' '}
                <Link href="/register" className="font-medium underline">
                    Create an account
                </Link>
            </p>
        </div>
    );
}
