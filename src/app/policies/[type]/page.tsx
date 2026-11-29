import type { Policy } from '@emporly/emporly-js';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContentPage } from '@/components/store/content-page';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const TYPES: readonly Policy['type'][] = [
    'return',
    'shipping',
    'privacy',
    'terms',
];

function policyType(value: string): Policy['type'] | null {
    return TYPES.find((type) => type === value) ?? null;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ type: string }>;
}): Promise<Metadata> {
    const type = policyType((await params).type);

    if (!type) {
        return {};
    }

    const ctx = await createServerEmporly();
    const [policy, defaults] = await Promise.all([
        ctx.api.policies.get({ type }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!policy) {
        return {};
    }

    return buildPageMetadata({
        defaults,
        fallbackTitle: policy.label,
        path: `/policies/${type}`,
    });
}

export default async function PolicyPage({
    params,
}: {
    params: Promise<{ type: string }>;
}) {
    const type = policyType((await params).type);

    if (!type) {
        notFound();
    }

    const ctx = await createServerEmporly();
    const [policy, store] = await Promise.all([
        ctx.api.policies.get({ type }).catch(() => null),
        ctx.api.store.get(),
    ]);

    if (!policy) {
        notFound();
    }

    return (
        <ContentPage
            title={policy.label}
            html={policy.html}
            path={`/policies/${type}`}
            policies={store.policies}
            locale={ctx.locale}
        />
    );
}
