import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlogComments } from '@/components/store/blog-comments';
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
        const [post, defaults] = await Promise.all([
            ctx.api.blog.posts.get({ post: slug }),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            seo: post.seo,
            defaults,
            fallbackTitle: post.title,
            path: `/blog/${slug}`,
            siteUrl: ctx.env.siteUrl,
        });
    } catch {
        return { title: 'Article' };
    }
}

export default async function BlogPostPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();

    let post;

    try {
        post = await ctx.api.blog.posts.get({ post: slug });
    } catch {
        notFound();
    }

    const comments = post.comments_open
        ? await ctx.api.blog.comments
              .list({ post: slug, per_page: 25 })
              .catch(() => ({ data: [] }))
        : { data: [] };

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        datePublished: post.published_at ?? undefined,
        dateModified: post.updated_at ?? undefined,
        author: { '@type': 'Person', name: post.author_name },
        image: post.cover_url ?? undefined,
    };

    return (
        <article className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <nav className="text-xs text-muted-foreground">
                <Link href="/blog" className="hover:underline">
                    Blog
                </Link>{' '}
                / <span className="text-foreground">{post.title}</span>
            </nav>

            <header className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{post.author_name}</span>
                    {post.published_at && (
                        <>
                            <span>·</span>
                            <span>{post.published_at.slice(0, 10)}</span>
                        </>
                    )}
                    <span>·</span>
                    <span>{post.reading_minutes} min read</span>
                </div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {post.title}
                </h1>
                {post.cover_url && (
                    <div className="overflow-hidden rounded-2xl border border-border">
                        <img
                            src={post.cover_url}
                            alt={post.title}
                            className="w-full object-cover"
                        />
                    </div>
                )}
            </header>

            <div
                className="prose max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: post.html }}
            />

            {post.comments_open && (
                <BlogComments slug={slug} initialComments={comments.data} />
            )}
        </article>
    );
}
