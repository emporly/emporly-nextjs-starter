import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContentPage } from '@/components/store/content-page';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [page, defaults] = await Promise.all([
        ctx.api.pages.get({ page: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!page) {
        return {};
    }

    return buildPageMetadata({
        seo: page.seo,
        defaults,
        fallbackTitle: page.title,
        path: `/pages/${slug}`,
    });
}

export default async function CmsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [page, store] = await Promise.all([
        ctx.api.pages.get({ page: slug }).catch(() => null),
        ctx.api.store.get(),
    ]);

    if (!page) {
        notFound();
    }

    return (
        <ContentPage
            title={page.title}
            html={page.html}
            path={`/pages/${slug}`}
            updatedAt={page.updated_at}
            policies={store.policies}
            locale={ctx.locale}
        />
    );
}
