import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const VALID_TYPES = new Set(['return', 'shipping', 'privacy', 'terms']);

export async function generateMetadata({
    params,
}: {
    params: Promise<{ type: string }>;
}): Promise<Metadata> {
    try {
        const { type } = await params;

        if (!VALID_TYPES.has(type)) {
            return { title: 'Policy' };
        }

        const ctx = await createServerEmporly();
        const [policy, defaults] = await Promise.all([
            ctx.api.policies.get({
                type: type as 'return' | 'shipping' | 'privacy' | 'terms',
            }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            defaults,
            fallbackTitle: policy.label,
            path: `/policies/${type}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Policy' };
    }
}

export default async function PolicyPage({
    params,
}: {
    params: Promise<{ type: string }>;
}) {
    const { type } = await params;

    if (!VALID_TYPES.has(type)) {
        notFound();
    }

    const ctx = await createServerEmporly();
    let policy;

    try {
        policy = await ctx.api.policies.get({
            type: type as 'return' | 'shipping' | 'privacy' | 'terms',
        });
    } catch {
        notFound();
    }

    return (
        <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
            <nav className="text-xs text-muted-foreground">
                <Link href="/" className="hover:underline">
                    Home
                </Link>{' '}
                / <span className="text-foreground">{policy.label}</span>
            </nav>
            <h1 className="text-3xl font-semibold tracking-tight">
                {policy.label}
            </h1>
            <div
                className="prose max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: policy.html }}
            />
        </article>
    );
}
