import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    try {
        const ctx = await createServerEmporly();
        const defaults = await ctx.api.store.seo();

        return buildPageMetadata({
            defaults,
            fallbackTitle: 'Blog',
            path: '/blog',
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Blog' };
    }
}

export default async function BlogIndexPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const ctx = await createServerEmporly();
    const category = typeof sp.category === 'string' ? sp.category : undefined;
    const tag = typeof sp.tag === 'string' ? sp.tag : undefined;
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;

    const [posts, categories, tags] = await Promise.all([
        ctx.api.blog.posts.list({ category, tag, page, per_page: 12 }),
        ctx.api.blog.categories.list().catch(() => []),
        ctx.api.blog.tags.list().catch(() => []),
    ]);

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
            <div>
                <h1 className="text-3xl font-semibold tracking-tight">Blog</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Stories, guides, and product updates
                </p>
            </div>

            {(categories.length > 0 || tags.length > 0) && (
                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/blog"
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                            !category && !tag
                                ? 'border-brand bg-brand text-brand-foreground'
                                : 'border-border'
                        }`}
                    >
                        All posts
                    </Link>
                    {categories.map((c) => (
                        <Link
                            key={c.slug}
                            href={`/blog?category=${encodeURIComponent(c.slug)}`}
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                category === c.slug
                                    ? 'border-brand bg-brand text-brand-foreground'
                                    : 'border-border'
                            }`}
                        >
                            {c.name}
                        </Link>
                    ))}
                    {tags.map((t) => (
                        <Link
                            key={t.slug}
                            href={`/blog?tag=${encodeURIComponent(t.slug)}`}
                            className={`rounded-full border px-3 py-1 text-xs ${
                                tag === t.slug
                                    ? 'border-brand bg-brand text-brand-foreground'
                                    : 'border-border text-muted-foreground'
                            }`}
                        >
                            #{t.name}
                        </Link>
                    ))}
                </div>
            )}

            {posts.data.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
                    No articles published yet.
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.data.map((post) => (
                        <Link
                            key={post.id}
                            href={`/blog/${post.slug}`}
                            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                                {post.cover_url && (
                                    <img
                                        src={post.cover_url}
                                        alt={post.title}
                                        className="size-full object-cover transition-transform group-hover:scale-105"
                                    />
                                )}
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-5">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    {post.category && (
                                        <span>{post.category.name}</span>
                                    )}
                                    <span>·</span>
                                    <span>{post.reading_minutes} min read</span>
                                </div>
                                <h2 className="font-semibold leading-snug group-hover:underline">
                                    {post.title}
                                </h2>
                                <p className="line-clamp-3 text-sm text-muted-foreground">
                                    {post.summary}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
