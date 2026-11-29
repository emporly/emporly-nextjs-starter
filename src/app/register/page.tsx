import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthFrameClient } from '@/components/store/auth-frame-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Create account',
    robots: { index: false, follow: false },
};

export default async function RegisterPage() {
    const ctx = await createServerEmporly();

    if (await ctx.session.get()) {
        redirect('/account');
    }

    return (
        <div className="mx-auto max-w-md space-y-6 px-4 py-12">
            <div className="space-y-1 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create your account
                </h1>
                <p className="text-sm text-muted-foreground">
                    Save delivery addresses and track every order.
                </p>
            </div>

            <AuthFrameClient mode="register" redirectTo="/account" />

            <p className="text-center text-sm text-muted-foreground">
                Already registered?{' '}
                <Link href="/login" className="font-medium underline">
                    Sign in
                </Link>
            </p>
        </div>
    );
}
