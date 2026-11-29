import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    try {
        const { slug } = await params;
        const ctx = await createServerEmporly();
        const [page, defaults] = await Promise.all([
            ctx.api.pages.get({ page: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: page.seo,
            defaults,
            fallbackTitle: page.title,
            path: `/pages/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Page' };
    }
}

export default async function CmsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();

    let page;

    try {
        page = await ctx.api.pages.get({ page: slug });
    } catch {
        notFound();
    }

    return (
        <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
            <nav className="text-xs text-muted-foreground">
                <Link href="/" className="hover:underline">
                    Home
                </Link>{' '}
                / <span className="text-foreground">{page.title}</span>
            </nav>
            <h1 className="text-3xl font-semibold tracking-tight">
                {page.title}
            </h1>
            <div
                className="prose max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: page.html }}
            />
        </article>
    );
}
